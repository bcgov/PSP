import Multiselect from 'multiselect-react-dropdown';

import { readOnlyMultiSelectStyle } from '@/components/common/form';
import { Section } from '@/components/common/Section/Section';
import { SectionField } from '@/components/common/Section/SectionField';
import { FormattedText } from '@/components/common/styles';
import { ApiGen_Base_CodeType } from '@/models/api/generated/ApiGen_Base_CodeType';
import { ApiGen_CodeTypes_LeaseLicenceTypes } from '@/models/api/generated/ApiGen_CodeTypes_LeaseLicenceTypes';
import { ApiGen_CodeTypes_LeaseProgramTypes } from '@/models/api/generated/ApiGen_CodeTypes_LeaseProgramTypes';
import { ApiGen_CodeTypes_LeasePurposeTypes } from '@/models/api/generated/ApiGen_CodeTypes_LeasePurposeTypes';
import { ApiGen_Concepts_Lease } from '@/models/api/generated/ApiGen_Concepts_Lease';
import { exists, prettyFormatDate } from '@/utils';
import { concatValues } from '@/utils/formUtils';

export interface IDetailAdministrationProps {
  lease: ApiGen_Concepts_Lease;
}

/**
 * Sub-form containing lease detail administration fields
 * @param {IDetailAdministrationProps} param0
 */
export const DetailAdministration: React.FunctionComponent<
  React.PropsWithChildren<IDetailAdministrationProps>
> = ({ lease }: IDetailAdministrationProps) => {
  const responsibilityDate = lease.responsibilityEffectiveDate;

  const intendedUse = lease?.description;
  const leasePurposes = lease.leasePurposes;

  const selectedPurposes: ApiGen_Base_CodeType<string>[] =
    leasePurposes?.map(x => x.leasePurposeTypeCode).filter(exists) ?? [];

  const otherPurposeIndex = leasePurposes.findIndex(
    x => x.leasePurposeTypeCode.id === ApiGen_CodeTypes_LeasePurposeTypes.OTHER,
  );

  const leaseTypeDescription = concatValues(
    [
      lease?.type?.description,
      lease?.type?.id === ApiGen_CodeTypes_LeaseLicenceTypes.OTHER ? lease?.otherType : null,
    ],
    ' - ',
  );

  return (
    <>
      <Section initiallyExpanded={true} isCollapsable={true} header="Administration">
        <SectionField label="Program" labelWidth={{ xs: 3 }}>
          {lease.programName}
        </SectionField>
        {lease.programType?.id === ApiGen_CodeTypes_LeaseProgramTypes.OTHER && (
          <SectionField label="Other program" labelWidth={{ xs: 3 }}>
            {lease.otherProgramType}
          </SectionField>
        )}

        <SectionField label="Type" labelWidth={{ xs: 3 }}>
          {leaseTypeDescription}
        </SectionField>

        <SectionField label="Purpose(s)" labelWidth={{ xs: 3 }}>
          <Multiselect
            disable
            disablePreSelectedValues
            hidePlaceholder
            placeholder=""
            selectedValues={selectedPurposes}
            displayValue="description"
            style={readOnlyMultiSelectStyle}
          />
          {leasePurposes.some(
            x => x.leasePurposeTypeCode.id === ApiGen_CodeTypes_LeasePurposeTypes.OTHER,
          ) && <>{lease.leasePurposes[otherPurposeIndex].purposeOtherDescription}</>}
        </SectionField>
        <SectionField label="Initiator" labelWidth={{ xs: 3 }}>
          {lease.initiatorType?.description}
        </SectionField>
        <SectionField label="Responsibility" labelWidth={{ xs: 3 }}>
          {lease.responsibilityType?.description}
        </SectionField>
        <SectionField label="Effective date" labelWidth={{ xs: 3 }}>
          {prettyFormatDate(responsibilityDate)}
        </SectionField>
        <SectionField label="MOTT contact" labelWidth={{ xs: 3 }}>
          {lease.motiName}
        </SectionField>
        <SectionField label="MOTT region" labelWidth={{ xs: 3 }}>
          {lease.region?.description}
        </SectionField>
        <SectionField
          label="Intended use"
          labelWidth={{ xs: 3 }}
          valueTestId="intended-use"
          tooltip="The purpose for which the license is issued, as per the agreement"
        >
          <FormattedText as="p">{intendedUse}</FormattedText>
        </SectionField>
        <SectionField
          label="Primary arbitration city"
          labelWidth={{ xs: 3 }}
          valueTestId="primaryArbitrationCity"
        >
          {lease.primaryArbitrationCity}
        </SectionField>
      </Section>
    </>
  );
};

export default DetailAdministration;
