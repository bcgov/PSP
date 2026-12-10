import Multiselect from 'multiselect-react-dropdown';
import React from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import { useHistory } from 'react-router-dom';

import { EditButton } from '@/components/common/buttons/EditButton';
import ExpandableTextCard from '@/components/common/ExpandableTextArea';
import { readOnlyMultiSelectStyle } from '@/components/common/form';
import LoadingBackdrop from '@/components/common/LoadingBackdrop';
import { Section } from '@/components/common/Section/Section';
import { SectionField } from '@/components/common/Section/SectionField';
import {
  InlineContainer,
  StyledEditWrapper,
  StyledSubtleText,
  StyledSummarySection,
} from '@/components/common/Section/SectionStyles';
import { FormattedText } from '@/components/common/styles';
import TooltipIcon from '@/components/common/TooltipIcon';
import AreaContainer from '@/components/measurements/AreaContainer';
import VolumeContainer from '@/components/measurements/VolumeContainer';
import * as API from '@/constants/API';
import { Claims } from '@/constants/index';
import { useQuery } from '@/hooks/use-query';
import useKeycloakWrapper from '@/hooks/useKeycloakWrapper';
import useLookupCodeHelpers from '@/hooks/useLookupCodeHelpers';
import { ApiGen_CodeTypes_PropertyTenureTypes } from '@/models/api/generated/ApiGen_CodeTypes_PropertyTenureTypes';
import { exists, prettyFormatDate } from '@/utils';
import { booleanToYesNoUnknownString, stringToBoolean } from '@/utils/formUtils';
import { getPrettyLatLng } from '@/utils/mapPropertyUtils';

import { IPropertyDetailsForm } from './PropertyDetailsTabView.helpers';
import { OperationContainer } from './propertyOperation/OperationContainer';
import { OperationSectionView } from './propertyOperation/OperationSectionView';

export interface IPropertyDetailsTabView {
  property?: IPropertyDetailsForm;
  loading: boolean;
}

/**
 * Provides basic property information, as displayed under "Property Details" tab on the Property Information slide-out
 * @returns the rendered property details panel
 */
export const PropertyDetailsTabView: React.FunctionComponent<IPropertyDetailsTabView> = ({
  property,
  loading,
}) => {
  const { getOptionsByType } = useLookupCodeHelpers();
  const { hasClaim } = useKeycloakWrapper();

  const pphTypeOptions = getOptionsByType(API.PPH_STATUS_TYPES);

  const pphStatusTypeCodeDesc = pphTypeOptions.find(
    pph => pph.value === property?.pphStatusTypeCode,
  )?.label;

  const anomalies = property?.anomalies;
  const tenureStatus = property?.tenures;
  const tenureCleanups = property?.tenureCleanups;
  const roadType = property?.roadTypes;
  const address = property?.address;
  const query = useQuery();
  const history = useHistory();

  // show/hide conditionals
  const isHighwayRoad = tenureStatus?.some(
    obj => obj?.id === ApiGen_CodeTypes_PropertyTenureTypes.HWYROAD,
  );
  const isIndianReserve = tenureStatus?.some(
    obj => obj?.id === ApiGen_CodeTypes_PropertyTenureTypes.IRESERVE,
  );
  const isVolumetricParcel = stringToBoolean(property?.isVolumetricParcel || '');
  const propertyIsRetired = exists(property) && property.isRetired;

  return (
    <StyledSummarySection>
      <LoadingBackdrop show={loading} parentScreen={true} />
      <StyledEditWrapper className="mr-3 my-1">
        {hasClaim(Claims.PROPERTY_EDIT) && !propertyIsRetired ? (
          <EditButton
            title="Edit property details"
            onClick={() => {
              query.set('edit', 'true');
              history.push({ search: query.toString() });
            }}
            style={{ float: 'right' }}
          />
        ) : null}
        {hasClaim(Claims.PROPERTY_EDIT) && propertyIsRetired ? (
          <TooltipIcon
            toolTipId="property-retired-tooltip"
            toolTip="Retired records are referenced for historical purposes only and cannot be edited or deleted"
          />
        ) : null}
      </StyledEditWrapper>
      <Section header="Property Address">
        {exists(address) ? (
          <>
            <StyledSubtleText>
              This is the address stored in PIMS application for this property and will be used
              wherever this property&apos;s address is needed.
            </StyledSubtleText>
            <SectionField label="Address">
              {address?.streetAddress1 && <div>{address?.streetAddress1}</div>}
              {address?.streetAddress2 && <div>{address?.streetAddress2}</div>}
              {address?.streetAddress3 && <div>{address?.streetAddress3}</div>}
            </SectionField>
            <SectionField label="City">{address?.municipality}</SectionField>
            <SectionField label="Province">{address?.province?.description}</SectionField>
            <SectionField label="Postal code">{address?.postal}</SectionField>
            <SectionField label="General location">{property?.generalLocation}</SectionField>
          </>
        ) : (
          <b>Property address not available.</b>
        )}
      </Section>

      <Section header="Property Attributes">
        <SectionField label="Legal description">
          <FormattedText as="p">{property?.landLegalDescription}</FormattedText>
        </SectionField>
        <SectionField label="MOTT region">{property?.region?.description}</SectionField>
        <SectionField label="Highways district">
          <InlineContainer>
            {property?.district?.description !== 'Cannot determine' && (
              <>{property?.district?.id}-</>
            )}
            {property?.district?.description}
          </InlineContainer>
        </SectionField>
        <SectionField label="Electoral district">
          {property?.electoralDistrict?.properties.ED_NAME}
        </SectionField>
        <SectionField label="Agricultural land reserve">
          {property?.isALR ? 'Yes' : 'No'}
        </SectionField>
        <SectionField
          label="Railway belt / Dominion patent"
          tooltip="A parcel that was previously part of a railway belt or a Dominion patent."
        >
          {booleanToYesNoUnknownString(property?.isRwyBeltDomPatent)}
        </SectionField>
        <SectionField label="Land parcel type">{property?.propertyType?.description}</SectionField>
        <SectionField label="Municipal zoning">{property?.municipalZoning}</SectionField>
        <SectionField label="Anomalies">
          <Multiselect
            disable
            disablePreSelectedValues
            hidePlaceholder
            placeholder=""
            selectedValues={anomalies}
            displayValue="description"
            style={readOnlyMultiSelectStyle}
          />
        </SectionField>
        <SectionField label="Coordinates">{`${getPrettyLatLng(property?.location)}`}</SectionField>
      </Section>

      <Section header="Tenure">
        <SectionField label="Tenure status">
          <Multiselect
            disable
            disablePreSelectedValues
            hidePlaceholder
            placeholder=""
            selectedValues={tenureStatus}
            displayValue="description"
            style={readOnlyMultiSelectStyle}
          />
        </SectionField>
        <SectionField label="Tenure cleanup">
          <Multiselect
            disable
            disablePreSelectedValues
            hidePlaceholder
            placeholder=""
            selectedValues={tenureCleanups}
            displayValue="description"
            style={readOnlyMultiSelectStyle}
          />
        </SectionField>
        {isHighwayRoad && (
          <>
            <SectionField label="Provincial public hwy">
              {pphStatusTypeCodeDesc ?? 'Unknown'}
            </SectionField>
            <SectionField label="Highway / Road Details">
              <Multiselect
                disable
                disablePreSelectedValues
                hidePlaceholder
                placeholder=""
                selectedValues={roadType}
                displayValue="description"
                style={readOnlyMultiSelectStyle}
              />
            </SectionField>
          </>
        )}
      </Section>

      {isIndianReserve && (
        <Section header="First Nations Information">
          <SectionField label="Band name">{property?.firstNations?.bandName}</SectionField>
          <SectionField label="Reserve name">{property?.firstNations?.reserveName}</SectionField>
        </Section>
      )}

      <Section header="Measurements">
        <SectionField label="Area" labelWidth={{ xs: 2 }}>
          <AreaContainer
            landArea={property?.landArea ?? undefined}
            unitCode={property?.areaUnit?.id ?? undefined}
          />
        </SectionField>

        <SectionField
          label="Is this a volumetric parcel?"
          labelWidth={{ xs: 'auto' }}
          className="py-4"
        >
          <Form.Check
            inline
            label="Yes"
            name="is-volumetric-radio"
            type="radio"
            id={`inline-isVolumetric-yes`}
            checked={property?.isVolumetricParcel === 'true'}
            disabled
          />
          <Form.Check
            inline
            label="No"
            name="is-volumetric-radio"
            type="radio"
            id={`inline-isVolumetric-no`}
            value={'yes'}
            checked={property?.isVolumetricParcel === 'false'}
            disabled
          />
        </SectionField>
        {isVolumetricParcel && (
          <SectionField label="Volume" labelWidth={{ xs: 2 }}>
            <Row>
              <Col>
                <VolumeContainer
                  volumetricMeasurement={property?.volumetricMeasurement ?? undefined}
                  volumetricUnit={property?.volumetricUnit?.id ?? undefined}
                  volumetricType={property?.volumetricType?.description ?? undefined}
                />
              </Col>
              <Col>
                <SectionField label="Type" labelWidth={{ xs: 'auto' }}>
                  {property?.volumetricType?.description}
                </SectionField>
              </Col>
            </Row>
          </SectionField>
        )}
      </Section>
      <OperationContainer propertyId={property?.id} View={OperationSectionView} />

      <Section header="Surplus Declaration">
        <SectionField label="Surplus declaration type" valueTestId="surplusDeclarationType">
          {property.surplusDeclarationType?.description ?? ''}
        </SectionField>
        <SectionField label="Surplus declaration date" valueTestId="surplusDeclarationDate">
          {prettyFormatDate(property.surplusDeclarationDate ?? '')}
        </SectionField>
        <SectionField
          label="Comment"
          contentWidth={{ xs: 12 }}
          valueTestId="surplusDeclarationComment"
        >
          <ExpandableTextCard text={property.surplusDeclarationComment ?? ''} maxHeight={200} />
        </SectionField>
      </Section>
    </StyledSummarySection>
  );
};
