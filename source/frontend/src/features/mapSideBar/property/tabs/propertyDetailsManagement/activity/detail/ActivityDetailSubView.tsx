import Multiselect from 'multiselect-react-dropdown';
import * as React from 'react';

import ContactLink from '@/components/common/ContactLink';
import { readOnlyMultiSelectStyle } from '@/components/common/form';
import { PrimaryContactSelectorDetails } from '@/components/common/form/PrimaryContactSelector/PrimaryContactSelectorView';
import { Section } from '@/components/common/Section/Section';
import { SectionField } from '@/components/common/Section/SectionField';
import { ApiGen_Base_CodeType } from '@/models/api/generated/ApiGen_Base_CodeType';
import { ApiGen_Concepts_ManagementActivity } from '@/models/api/generated/ApiGen_Concepts_ManagementActivity';
import { exists, prettyFormatDate } from '@/utils';
import { formatApiPersonNames } from '@/utils/personUtils';

interface IPropertyActivityDetailsSubViewProps {
  activity: ApiGen_Concepts_ManagementActivity | null;
}

const PropertyActivityDetailsSubView: React.FunctionComponent<
  IPropertyActivityDetailsSubViewProps
> = props => {
  const selectedSubTypes: ApiGen_Base_CodeType<string>[] =
    props.activity?.activitySubTypeCodes.map(x => x.managementActivitySubtypeCode).filter(exists) ??
    [];

  const getRequestorName = () => {
    if (props.activity?.requestorPerson) {
      return formatApiPersonNames(props.activity.requestorPerson);
    } else if (props.activity?.requestorOrganization) {
      return props.activity.requestorOrganization?.name;
    }
    return null;
  };

  const getRequestorContactLink = () => {
    if (props.activity?.requestorPerson) {
      return `/contact/P${props.activity.requestorPerson?.id}`;
    } else if (props.activity?.requestorOrganization) {
      return `/contact/O${props.activity.requestorOrganization?.id}`;
    }
    return null;
  };

  return (
    <Section header="Activity Details">
      <SectionField label="Activity type" contentWidth={{ xs: 7 }}>
        {props.activity.activityTypeCode?.description}
      </SectionField>
      <SectionField label="Sub-type(s)" contentWidth={{ xs: 7 }}>
        <Multiselect
          disable
          disablePreSelectedValues
          hidePlaceholder
          placeholder=""
          selectedValues={selectedSubTypes}
          displayValue="description"
          style={readOnlyMultiSelectStyle}
          data-testid="activitySubTypes"
        />
      </SectionField>
      <SectionField label="Activity status" contentWidth={{ xs: 7 }}>
        {props.activity.activityStatusTypeCode?.description}
      </SectionField>
      <SectionField label="Commencement" contentWidth={{ xs: 7 }}>
        {prettyFormatDate(props.activity.requestAddedDateOnly)}
      </SectionField>
      <SectionField label="Completion" contentWidth={{ xs: 7 }}>
        {prettyFormatDate(props.activity.completionDateOnly)}
      </SectionField>
      <SectionField label="Description" contentWidth={{ xs: 7 }}>
        {props.activity.description}
      </SectionField>

      <SectionField label="Ministry contacts" contentWidth={{ xs: 7 }}>
        {props.activity.ministryContacts?.map(contact => (
          <>{contact.person !== null && <ContactLink person={contact.person} />}</>
        ))}
      </SectionField>
      <PrimaryContactSelectorDetails
        label="Requestor"
        teamMemberName={getRequestorName()}
        teamMemberUrl={getRequestorContactLink()}
        primaryContactName={
          props.activity?.requestorPrimaryContactId
            ? formatApiPersonNames(props.activity?.requestorPrimaryContact)
            : ''
        }
        primaryContactUrl={`/contact/P${props.activity?.requestorPrimaryContactId}`}
        showPrimaryContact={!!props.activity?.requestorPrimaryContactId}
        tooltip="Document the source of the request by entering the name of the person, organization or other entity from which the request has been received"
      ></PrimaryContactSelectorDetails>
      <SectionField label="External contacts" contentWidth={{ xs: 7 }}>
        {props.activity.involvedParties?.map(party => (
          <React.Fragment key={party.id}>
            <>{exists(party.person) && <ContactLink person={party.person} />}</>
            <>{exists(party.organization) && <ContactLink organization={party.organization} />}</>
          </React.Fragment>
        ))}
      </SectionField>
      <SectionField label="Service provider" contentWidth={{ xs: 7 }}>
        <>
          {props.activity.serviceProviderPerson !== null && (
            <ContactLink person={props.activity.serviceProviderPerson} />
          )}
          {props.activity.serviceProviderOrg !== null && (
            <ContactLink organization={props.activity.serviceProviderOrg} />
          )}
        </>
      </SectionField>
    </Section>
  );
};

export default PropertyActivityDetailsSubView;
