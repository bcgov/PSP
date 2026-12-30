import { first } from 'lodash';
import { Fragment } from 'react';
import { FaUserPlus } from 'react-icons/fa';
import styled from 'styled-components';

import EditButton from '@/components/common/buttons/EditButton';
import { PrimaryContactSelectorDetails } from '@/components/common/form/PrimaryContactSelector/PrimaryContactSelectorView';
import LoadingBackdrop from '@/components/common/LoadingBackdrop';
import { Section } from '@/components/common/Section/Section';
import { SectionField } from '@/components/common/Section/SectionField';
import { StyledEditWrapper, StyledSummarySection } from '@/components/common/Section/SectionStyles';
import { SectionListHeader } from '@/components/common/SectionListHeader';
import { FormattedText } from '@/components/common/styles';
import TooltipIcon from '@/components/common/TooltipIcon';
import { Claims, Roles } from '@/constants';
import { cannotEditMessage } from '@/features/mapSideBar/acquisition/common/constants';
import ReminderContainer from '@/features/notifications/ReminderContainer';
import { ReminderView } from '@/features/notifications/ReminderView';
import useKeycloakWrapper from '@/hooks/useKeycloakWrapper';
import { ApiGen_CodeTypes_NotificationTypes } from '@/models/api/generated/ApiGen_CodeTypes_NotificationTypes';
import { ApiGen_Concepts_ManagementFile } from '@/models/api/generated/ApiGen_Concepts_ManagementFile';
import { ApiGen_Concepts_ManagementFileContact } from '@/models/api/generated/ApiGen_Concepts_ManagementFileContact';
import { ApiGen_Concepts_Organization } from '@/models/api/generated/ApiGen_Concepts_Organization';
import { ApiGen_Concepts_Person } from '@/models/api/generated/ApiGen_Concepts_Person';
import { exists, prettyFormatDate } from '@/utils';
import { formatApiPersonNames } from '@/utils/personUtils';

import ManagementFileContactsList from './contacts/ManagementFileContactsList';
import ManagementStatusUpdateSolver from './ManagementStatusUpdateSolver';

export interface IManagementSummaryViewProps {
  managementFile: ApiGen_Concepts_ManagementFile;
  managementFileContacts: ApiGen_Concepts_ManagementFileContact[];
  fileStatusSolver: ManagementStatusUpdateSolver;
  isLoading: boolean;
  responsiblePayerPerson: ApiGen_Concepts_Person | null;
  responsiblePayerOrganization: ApiGen_Concepts_Organization | null;
  primaryContact: ApiGen_Concepts_Person | null;
  onFileEdit: () => void;
  onAddContact: () => void;
  onEditContact: (contactId: number) => void;
  onDeleteContact: (contactId: number) => void;
}

export const ManagementSummaryView: React.FunctionComponent<IManagementSummaryViewProps> = ({
  managementFile,
  managementFileContacts,
  fileStatusSolver,
  isLoading,
  responsiblePayerPerson,
  responsiblePayerOrganization,
  primaryContact,
  onFileEdit,
  onAddContact,
  onEditContact,
  onDeleteContact,
}) => {
  const keycloak = useKeycloakWrapper();

  const canEditDetails = () => {
    if (
      (keycloak.hasRole(Roles.SYSTEM_ADMINISTRATOR) || !fileStatusSolver.isAdminProtected()) &&
      managementFile.canEdit === true
    ) {
      return true;
    }
    return false;
  };

  const projectName = managementFile.project
    ? managementFile.project?.code + ' - ' + managementFile.project?.description
    : '';

  const productName = managementFile.product
    ? managementFile.product?.code + ' ' + managementFile.product?.description
    : '';

  const noticeOfClaim = exists(managementFile?.noticeOfClaim)
    ? first(managementFile.noticeOfClaim)
    : null;

  return (
    <StyledSummarySection>
      <StyledEditWrapper className="mr-3 my-1">
        {keycloak.hasClaim(Claims.MANAGEMENT_EDIT) && managementFile && canEditDetails() ? (
          <EditButton
            title="Edit management file"
            onClick={onFileEdit}
            style={{ float: 'right' }}
          />
        ) : null}
        {keycloak.hasClaim(Claims.MANAGEMENT_EDIT) && managementFile && !canEditDetails() ? (
          <TooltipIcon
            toolTipId={`${managementFile.id || 0}-summary-cannot-edit-tooltip`}
            toolTip={cannotEditMessage}
          />
        ) : null}
      </StyledEditWrapper>
      <Section>
        <SectionField label="Status" labelWidth={{ xs: '5' }} valueTestId="management-status">
          {managementFile.fileStatusTypeCode?.description}
        </SectionField>
      </Section>

      <Section header="Project">
        <SectionField
          label="Ministry project"
          labelWidth={{ xs: '5' }}
          valueTestId="management-project"
        >
          {projectName}
        </SectionField>
        <SectionField label="Product" labelWidth={{ xs: '5' }} valueTestId="management-product">
          {productName}
        </SectionField>
        <SectionField label="Funding" labelWidth={{ xs: '5' }} valueTestId="management-funding">
          {managementFile.fundingTypeCode?.description}
        </SectionField>
      </Section>

      <Section header="Management Details">
        <SectionField
          label="Management file name"
          labelWidth={{ xs: '5' }}
          valueTestId="management-file-name"
        >
          {managementFile.fileName}
        </SectionField>
        <SectionField
          label="Historical file number"
          labelWidth={{ xs: '5' }}
          valueTestId="management-legacy-file-number"
        >
          {managementFile.legacyFileNum}
        </SectionField>
        <SectionField label="Purpose" labelWidth={{ xs: '5' }} valueTestId="management-purpose">
          {managementFile.purposeTypeCode?.description}
        </SectionField>

        <PrimaryContactSelectorDetails
          label={'Responsible payer'}
          labelWidth={{ xs: '5' }}
          teamMemberName={
            exists(responsiblePayerOrganization)
              ? responsiblePayerOrganization.name
              : exists(responsiblePayerPerson)
              ? formatApiPersonNames(responsiblePayerPerson)
              : ''
          }
          teamMemberUrl={
            exists(managementFile.responsiblePayerOrganizationId)
              ? `/contact/O${managementFile.responsiblePayerOrganizationId}`
              : `/contact/P${managementFile.responsiblePayerPersonId}`
          }
          primaryContactName={exists(primaryContact) ? formatApiPersonNames(primaryContact) : ''}
          primaryContactUrl={`/contact/P${managementFile.responsiblePayerPrimaryContactId}`}
          showPrimaryContact={!!managementFile.responsiblePayerOrganizationId}
        ></PrimaryContactSelectorDetails>

        <SectionField
          label="Additional details"
          labelWidth={{ xs: '5' }}
          valueTestId="management-additional-details"
        >
          {managementFile.additionalDetails}
        </SectionField>
        <SectionField label="Ministry region" labelWidth={{ xs: '5' }}>
          {managementFile?.regionCode?.description}
        </SectionField>
      </Section>

      <Section
        isCollapsable
        initiallyExpanded
        header={
          <SectionListHeader
            claims={[Claims.MANAGEMENT_EDIT]}
            title="Management Contact"
            addButtonText="Add a Contact"
            addButtonIcon={<FaUserPlus size={'2rem'} />}
            onButtonAction={() => onAddContact()}
            isAddEnabled={managementFile.canEdit === true}
          />
        }
      >
        <LoadingBackdrop show={isLoading} />
        <ManagementFileContactsList
          managementFileContacts={managementFileContacts ?? []}
          onContactEdit={onEditContact}
          onContactDelete={onDeleteContact}
          canEdit={managementFile.canEdit === true}
        />
      </Section>

      <Section header="Management Team">
        {managementFile.managementTeam?.map((teamMember, index) => (
          <Fragment key={`management-team-${teamMember?.id ?? index}`}>
            <PrimaryContactSelectorDetails
              label={teamMember?.teamProfileType?.description || ''}
              teamMemberName={
                teamMember?.personId
                  ? formatApiPersonNames(teamMember?.person)
                  : teamMember?.organization?.name ?? ''
              }
              teamMemberUrl={
                teamMember?.personId
                  ? `/contact/P${teamMember?.personId}`
                  : `/contact/O${teamMember?.organizationId}`
              }
              primaryContactName={formatApiPersonNames(teamMember?.primaryContact)}
              primaryContactUrl={`/contact/P${teamMember?.primaryContactId}`}
              showPrimaryContact={!!teamMember?.organizationId}
              index={index}
            ></PrimaryContactSelectorDetails>
          </Fragment>
        ))}
      </Section>
      <Section header="Notice of Claim">
        <SectionField label="Received date">
          <StyledReminderContent>
            {prettyFormatDate(noticeOfClaim?.receivedDate)}
            {noticeOfClaim?.receivedDate && (
              <ReminderContainer
                keyDate={noticeOfClaim?.receivedDate}
                keyDateLabel="Received date"
                notificationType={ApiGen_CodeTypes_NotificationTypes.NOC}
                notificationSource={{
                  managementFileId: noticeOfClaim?.managementFileId,
                  noticeOfClaimId: noticeOfClaim?.id,
                }}
                View={ReminderView}
              />
            )}
          </StyledReminderContent>
        </SectionField>
        <SectionField label="Comment">
          <FormattedText as="p">{noticeOfClaim?.comment}</FormattedText>
        </SectionField>
      </Section>
    </StyledSummarySection>
  );
};

export default ManagementSummaryView;

const StyledReminderContent = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 1.2rem;
`;
