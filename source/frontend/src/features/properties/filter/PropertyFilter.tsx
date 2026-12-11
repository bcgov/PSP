import { Formik } from 'formik';
import { Feature, Geometry } from 'geojson';
import { geoJSON } from 'leaflet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Row } from 'react-bootstrap';
import Col from 'react-bootstrap/Col';
import { toast } from 'react-toastify';
import styled from 'styled-components';

import { ResetButton, SearchButton } from '@/components/common/buttons';
import { Form, Input, ProjectSelector, Select } from '@/components/common/form';
import { useMapStateMachine } from '@/components/common/mapFSM/MapStateMachineContext';
import { InlineFlexDiv } from '@/components/common/styles';
import TooltipIcon from '@/components/common/TooltipIcon';
import { getFeatureLatLng } from '@/components/maps/leaflet/Layers/PointClusterer';
import { TableSort } from '@/components/Table/TableSort';
import { IGeographicNamesProperties } from '@/hooks/pims-api/interfaces/IGeographicNamesProperties';
import { useGeocoderRepository } from '@/hooks/useGeocoderRepository';
import { ApiGen_Concepts_Property } from '@/models/api/generated/ApiGen_Concepts_Property';
import { PMBC_FullyAttributed_Feature_Properties } from '@/models/layers/parcelMapBC';
import { PIMS_Property_View } from '@/models/layers/pimsPropertyView';
import { useTenant } from '@/tenants';
import { exists, normalizePid, pidFormatter } from '@/utils';

import { GeocoderAutoComplete } from '../components/GeocoderAutoComplete';
import { CoordinateSearchForm } from './CoordinateSearch/CoordinateSearchForm';
import { DmsCoordinates } from './CoordinateSearch/models';
import { GeographicNameInput } from './GeographicNameInput';
import { defaultPropertyFilter, IPropertyFilter } from './IPropertyFilter';
import { SearchToggleOption } from './PropertySearchToggle';
import { PropertyFilterValidationSchema } from './validation';

/**
 * PropertyFilter component properties.
 */
export interface IPropertyFilterProps {
  /** The default filter to apply if a different one hasn't been set. */
  defaultFilter: IPropertyFilter;
  /** The current property filter */
  propertyFilter: IPropertyFilter;
  /** Callback event when the filter is changed during Mount. */
  onChange: (filter: IPropertyFilter) => void;
  /** Comma separated list of column names to sort by. */
  sort?: TableSort<ApiGen_Concepts_Property>;
  /** Event fire when sorting changes. */
  onSorting?: (sort: TableSort<ApiGen_Concepts_Property>) => void;
  /** Which toggle view is currently active */
  toggle?: SearchToggleOption;
  /** Which toggle view is currently active */
  useGeocoder?: boolean;
}

type SurveyParcelOptions = 'district' | 'district-lot';
const SURVEY_PARCEL_LAYER_ID = 'crownSurveyParcels';

const SurveyParcelLayerSync: React.FC<{ searchBy: string }> = ({ searchBy }) => {
  const { activeLayers, setMapLayers } = useMapStateMachine();
  const previousSearchBy = useRef<string | null>(null);

  useEffect(() => {
    const wasSurveyParcel = previousSearchBy.current === 'surveyParcel';
    const isSurveyParcel = searchBy === 'surveyParcel';

    if (isSurveyParcel && !wasSurveyParcel) {
      if (!activeLayers.has(SURVEY_PARCEL_LAYER_ID)) {
        const nextLayers = new Set(activeLayers);
        nextLayers.add(SURVEY_PARCEL_LAYER_ID);
        setMapLayers(nextLayers);
      }
    } else if (!isSurveyParcel && wasSurveyParcel) {
      if (activeLayers.has(SURVEY_PARCEL_LAYER_ID)) {
        const nextLayers = new Set(activeLayers);
        nextLayers.delete(SURVEY_PARCEL_LAYER_ID);
        setMapLayers(nextLayers);
      }
    }

    previousSearchBy.current = searchBy;
  }, [activeLayers, searchBy, setMapLayers]);

  return null;
};

const dedupeByParcel = (
  pimsFeatures: Feature<Geometry, PIMS_Property_View>[],
  pmbcFeatures: Feature<Geometry, PMBC_FullyAttributed_Feature_Properties>[],
): Feature<Geometry>[] => {
  const seen = new Set<string>();
  const distinct: Feature<Geometry>[] = [];
  const add = (feature: Feature<Geometry>, pid: string, pin: string | null | undefined) => {
    const key = pid ? `pid:${pid}` : pin ? `pin:${pin}` : null;
    if (key === null) {
      distinct.push(feature);
    } else if (!seen.has(key)) {
      seen.add(key);
      distinct.push(feature);
    }
  };

  pimsFeatures.forEach(f =>
    add(f, normalizePid(f.properties?.PID_PADDED), f.properties?.PIN?.toString()),
  );
  pmbcFeatures.forEach(f =>
    add(f, normalizePid(f.properties?.PID?.toString()), f.properties?.PIN?.toString()),
  );
  return distinct;
};

/** Zooms the map to the result a search when it contains exactly one feature. */
const SingleResultZoom: React.FC<{ pending: boolean; onHandled: () => void }> = ({
  pending,
  onHandled,
}) => {
  const { mapFeatureData, requestFlyToBounds } = useMapStateMachine();
  const baselineData = useRef(mapFeatureData);

  useEffect(() => {
    if (!pending) {
      baselineData.current = mapFeatureData;
      return;
    }
    // wait for the search to deliver new results
    if (mapFeatureData === baselineData.current) {
      return;
    }

    const features = dedupeByParcel(
      mapFeatureData?.pimsFeatures?.features ?? [],
      mapFeatureData?.fullyAttributedFeatures?.features ?? [],
    );
    if (features.length === 1) {
      const bounds = geoJSON(features[0]).getBounds();
      if (bounds.isValid()) {
        requestFlyToBounds(bounds);
      }
    }
    onHandled();
  }, [pending, mapFeatureData, requestFlyToBounds, onHandled]);

  return null;
};

/**
 * Property filter bar to search for properties.
 * Applied filter will be added to the URL query parameters and stored in a redux store.
 */
export const PropertyFilter: React.FC<React.PropsWithChildren<IPropertyFilterProps>> = ({
  defaultFilter,
  propertyFilter,
  onChange,
  toggle = SearchToggleOption.Map,
  useGeocoder,
}) => {
  const { getSitePids } = useGeocoderRepository();
  const { landTitleDistricts } = useTenant();
  const [selectedSurveyParcelSearch, setSelectedSurveyParcelSearch] =
    useState<SurveyParcelOptions | null>(null);
  const [zoomToSingleResult, setZoomToSingleResult] = useState(false);
  const clearZoomToSingleResult = useCallback(() => setZoomToSingleResult(false), []);

  const initialValues = useMemo(() => {
    const values = { ...defaultFilter, ...propertyFilter };
    return values;
  }, [defaultFilter, propertyFilter]);

  const changeFilter = (values: IPropertyFilter) => {
    onChange?.({ ...values });
  };

  const resetFilter = () => {
    changeFilter(defaultPropertyFilter);
  };

  const searchOptions = [
    { label: 'PID', value: 'pid' },
    { label: 'PIN', value: 'pin' },
    { label: 'Address', value: 'address' },
    { label: 'Plan #', value: 'planNumber' },
    {
      label: 'Historical File #',
      value: 'historical',
    },
  ];

  if (toggle === SearchToggleOption.Map) {
    searchOptions.push(
      {
        label: 'POI Name',
        value: 'name',
      },
      {
        label: 'Lat/Long',
        value: 'coordinates',
      },
      {
        label: 'Survey Parcel',
        value: 'surveyParcel',
      },
      {
        label: 'Project',
        value: 'project',
      },
      {
        label: 'Legal Description',
        value: 'legalDescription',
      },
    );
  }

  return (
    <Formik<IPropertyFilter>
      initialValues={{ ...initialValues }}
      enableReinitialize
      validationSchema={PropertyFilterValidationSchema}
      onSubmit={(values, { setSubmitting }) => {
        setSubmitting(true);
        setZoomToSingleResult(
          toggle === SearchToggleOption.Map && ['coordinates', 'address'].includes(values.searchBy),
        );
        changeFilter(values);
        setSubmitting(false);
      }}
    >
      {({ isSubmitting, setFieldValue, values, resetForm, isValid }) => (
        <>
          <SurveyParcelLayerSync searchBy={values.searchBy} />
          <SingleResultZoom pending={zoomToSingleResult} onHandled={clearZoomToSingleResult} />
          <Form>
            <Row noGutters>
              <Col xs="12">
                <Select
                  field="searchBy"
                  options={searchOptions}
                  className="idir-input-group"
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    setFieldValue('latitude', null);
                    setFieldValue('longitude', null);
                    setFieldValue('pid', null);
                    setFieldValue('pin', null);
                    setFieldValue('planNumber', null);
                    setFieldValue('historical', null);
                    setFieldValue('name', null);
                    setFieldValue('district', null);
                    setFieldValue('section', null);
                    setFieldValue('township', null);
                    setFieldValue('range', null);
                    setFieldValue('districtLot', null);
                    setFieldValue('project', null);
                    setFieldValue('legalDescription', null);
                    if (e.target.value === 'coordinates') {
                      setFieldValue('coordinates', new DmsCoordinates());
                    } else {
                      setFieldValue('coordinates', null);
                    }

                    if (e.target.value === 'surveyParcel') {
                      setSelectedSurveyParcelSearch('district');

                      setFieldValue('district', 'ALL');
                      setFieldValue('section', '');
                      setFieldValue('township', '');
                      setFieldValue('range', '');
                    }
                  }}
                />
              </Col>
              <Col xs="12">
                {values.searchBy === 'pid' && (
                  <Input field="pid" placeholder="Enter a PID" displayErrorTooltips></Input>
                )}
                {values.searchBy === 'pin' && (
                  <Input field="pin" placeholder="Enter a PIN" displayErrorTooltips></Input>
                )}
                {values.searchBy === 'address' && useGeocoder && (
                  <GeocoderAutoComplete
                    data-testid="geocoder-mapview"
                    field="address"
                    placeholder="Enter an address"
                    onSelectionChanged={async val => {
                      const geocoderPidResponse = await getSitePids(val.siteId);
                      if (
                        geocoderPidResponse?.pids?.length === 1 &&
                        geocoderPidResponse?.pids[0] !== ''
                      ) {
                        setFieldValue('pid', geocoderPidResponse?.pids[0]);
                      } else {
                        if (geocoderPidResponse?.pids?.length > 1) {
                          toast.warn(
                            `Warning, multiple PIDs found for this address:\n ${geocoderPidResponse?.pids
                              .map(x => pidFormatter(x))
                              .join(
                                ',',
                              )} PIMS will search for the lat/lng of the property provided by geocoder instead of the PID.`,
                          );
                        } else {
                          toast.warn(
                            'No valid PIDs found for this address, using lat/long instead.',
                          );
                        }
                      }
                      setFieldValue('latitude', val.latitude);
                      setFieldValue('longitude', val.longitude);
                    }}
                    value={values.address}
                    autoSetting="off"
                  ></GeocoderAutoComplete>
                )}
                {values.searchBy === 'address' && !useGeocoder && (
                  <Input field="address" placeholder="Enter address"></Input>
                )}
                {values.searchBy === 'planNumber' && (
                  <Input field="planNumber" placeholder="Enter a plan number"></Input>
                )}
                {values.searchBy === 'historical' && (
                  <Input
                    field="historical"
                    placeholder="Enter a historical file# (LIS, PS, etc.)"
                  ></Input>
                )}
                {values.searchBy === 'legalDescription' && (
                  <>
                    <Input
                      as="textarea"
                      field="legalDescription"
                      placeholder="Enter a legal description"
                    />
                    <div style={{ marginTop: '-0.5rem', marginBottom: '0.5rem' }}>
                      <TooltipIcon
                        toolTipId="legal-description-tooltip"
                        toolTip="Searching by legal description may result in a slower search"
                        placement="right"
                      />
                    </div>
                  </>
                )}
                {values.searchBy === 'name' && (
                  <GeographicNameInput
                    field="name"
                    placeholder='Enter a POI name (e.g. "Langford Lake")'
                    onSelectionChanged={(
                      selection: Feature<Geometry, IGeographicNamesProperties>,
                    ) => {
                      if (exists(selection.geometry)) {
                        const lngLat = getFeatureLatLng(selection);
                        setFieldValue('latitude', lngLat[1]);
                        setFieldValue('longitude', lngLat[0]);
                      }
                    }}
                  />
                )}
              </Col>
              {values.searchBy === 'coordinates' && (
                <Col xs="12">
                  <CoordinateSearchForm field="coordinates" innerClassName="flex-nowrap" />
                </Col>
              )}

              {values.searchBy === 'surveyParcel' && (
                <>
                  <Row noGutters>
                    <Col>
                      <Select
                        field="district"
                        options={landTitleDistricts.map(ltd => ({
                          value: ltd,
                          label: ltd,
                        }))}
                      />
                    </Col>
                  </Row>

                  <Row noGutters>
                    <StyledRadioGroup>
                      <div className="radio-group">
                        <InlineFlexDiv>
                          <Form.Check
                            id="input-radio-district"
                            name="radio-district"
                            type="radio"
                            value="district"
                            checked={selectedSurveyParcelSearch === 'district'}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              setSelectedSurveyParcelSearch(
                                e.target.value.toString() as SurveyParcelOptions,
                              );
                              setFieldValue('districtLot', null);
                              setFieldValue('district', 'ALL');
                              setFieldValue('section', '');
                              setFieldValue('township', '');
                              setFieldValue('range', '');
                            }}
                          ></Form.Check>
                          <Form.Label className="form-check-label" htmlFor="input-radio-district">
                            District
                          </Form.Label>
                        </InlineFlexDiv>
                        <InlineFlexDiv>
                          <Form.Check
                            id="input-radio-district-lot"
                            name="radio-district-lot"
                            type="radio"
                            value="district-lot"
                            checked={selectedSurveyParcelSearch === 'district-lot'}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              setSelectedSurveyParcelSearch(
                                e.target.value.toString() as SurveyParcelOptions,
                              );
                              setFieldValue('section', null);
                              setFieldValue('township', null);
                              setFieldValue('range', null);
                              setFieldValue('districtLot', '');
                            }}
                          ></Form.Check>
                          <Form.Label
                            className="form-check-label"
                            htmlFor="input-radio-district-lot"
                          >
                            District Lot
                          </Form.Label>
                        </InlineFlexDiv>
                      </div>
                    </StyledRadioGroup>
                  </Row>

                  {selectedSurveyParcelSearch === 'district' && (
                    <>
                      <Row noGutters>
                        <Col>
                          <Input placeholder="Section" field="section" displayErrorTooltips></Input>
                        </Col>
                      </Row>
                      <Row noGutters>
                        <Col>
                          <Input
                            placeholder="Township"
                            field="township"
                            displayErrorTooltips
                          ></Input>
                        </Col>
                      </Row>
                      <Row noGutters>
                        <Col>
                          <Input placeholder="Range" field="range" displayErrorTooltips></Input>
                        </Col>
                      </Row>
                    </>
                  )}

                  {selectedSurveyParcelSearch === 'district-lot' && (
                    <Row noGutters>
                      <Col>
                        <Input
                          placeholder="District Lot"
                          field="districtLot"
                          displayErrorTooltips
                        ></Input>
                      </Col>
                    </Row>
                  )}
                </>
              )}
              {values.searchBy === 'project' && (
                <Col xs="12">
                  <ProjectSelector field="project" />
                </Col>
              )}
            </Row>
            <Row className="pt-2">
              <Col xs="auto">
                <SearchButton
                  disabled={
                    isSubmitting ||
                    !(
                      values.pid ||
                      values.pin ||
                      values.latitude ||
                      values.longitude ||
                      values.planNumber ||
                      values.address ||
                      values.historical ||
                      values.township ||
                      values.section ||
                      values.range ||
                      values.district ||
                      values.districtLot ||
                      values.project ||
                      values.legalDescription ||
                      (values.searchBy === 'coordinates' && isValid)
                    )
                  }
                >
                  Search
                </SearchButton>
              </Col>
              <Col xs="auto">
                <ResetButton
                  disabled={isSubmitting}
                  onClick={() => {
                    resetForm();
                    resetFilter();
                  }}
                >
                  Clear
                </ResetButton>
              </Col>
            </Row>
          </Form>
        </>
      )}
    </Formik>
  );
};

export const StyledRadioGroup = styled(Form.Group)`
  &.form-group {
    font-size: 1.5rem;
    display: flex;
    margin-bottom: 0;

    .radio-group {
      display: flex;
      flex-direction: row;
      row-gap: '0.4rem';
      margin-bottom: 1rem;

      .form-check {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 0.3rem;

        .form-check-input {
          margin-left: 0;
        }
      }

      .form-check-label {
        margin-left: 1rem;
        margin-bottom: 0.1rem;
      }
    }
  }

  .form-label {
    margin-bottom: unset;
  }
`;
