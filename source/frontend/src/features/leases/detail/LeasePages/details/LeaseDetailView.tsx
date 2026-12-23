import { Col, Row } from 'react-bootstrap';
import { FaExternalLinkAlt } from 'react-icons/fa';
import styled from 'styled-components';

import { Section } from '@/components/common/Section/Section';
import { SectionField } from '@/components/common/Section/SectionField';
import { FormattedText, StyledLink } from '@/components/common/styles';
import TooltipIcon from '@/components/common/TooltipIcon';
import ReminderContainer from '@/features/notifications/ReminderContainer';
import ReminderView from '@/features/notifications/ReminderView';
import { ApiGen_CodeTypes_LeasePaymentReceivableTypes } from '@/models/api/generated/ApiGen_CodeTypes_LeasePaymentReceivableTypes';
import { ApiGen_CodeTypes_LeaseStatusTypes } from '@/models/api/generated/ApiGen_CodeTypes_LeaseStatusTypes';
import { ApiGen_CodeTypes_NotificationTypes } from '@/models/api/generated/ApiGen_CodeTypes_NotificationTypes';
import { ApiGen_Concepts_Lease } from '@/models/api/generated/ApiGen_Concepts_Lease';
import { exists, prettyFormatDate } from '@/utils';
import { booleanToYesNoString, formatMinistryProject } from '@/utils/formUtils';
import { formatApiPersonNames } from '@/utils/personUtils';

export interface ILeaseDetailViewProps {
  lease: ApiGen_Concepts_Lease;
}

/**
 * Sub-form displaying the original and renewal period information presented in styled boxes.
 * @param {ILeaseDetailViewProps} param0
 */
export const LeaseDetailView: React.FunctionComponent<
  React.PropsWithChildren<ILeaseDetailViewProps>
> = ({ lease }) => {
  const projectName = exists(lease?.project)
    ? formatMinistryProject(lease?.project?.code, lease?.project?.description)
    : '';
  const productName = exists(lease?.product)
    ? lease?.product?.code + ' ' + lease?.product?.description
    : '';

  return (
    <>
      <Section header="Original Agreement">
        <SectionField label="Ministry project" labelWidth={{ xs: 3 }}>
          {projectName}
        </SectionField>
        <SectionField label="Product" labelWidth={{ xs: 3 }}>
          {productName}
        </SectionField>
        <SectionField
          label="Status"
          labelWidth={{ xs: 3 }}
          contentWidth={{ xs: 4 }}
          tooltip={
            <TooltipIcon
              toolTipId="lease-status-tooltip"
              toolTip={
                <ul>
                  <li>Draft: In progress but not finalized.</li>
                  <li>
                    Active: Finalized and all requirements met. Lease/Licence being actively
                    managed.
                  </li>
                  <li>
                    Terminated: The expiry date of the last agreement if by effluxion of time or the
                    early termination date for cause.
                  </li>
                  <li>Cancelled: Request cancelled by requestor or MOTI.</li>
                  <li>Duplicate: Duplicate file created by accident or data transfer.</li>
                  <li>Hold: Agreement in progress but will not be immediately addressed.</li>
                  <li>Archived: File to be archived as per ARCS/ORCS.</li>
                </ul>
              }
              placement="right"
            ></TooltipIcon>
          }
        >
          {lease.fileStatusTypeCode.description}
        </SectionField>

        {lease.fileStatusTypeCode.id === ApiGen_CodeTypes_LeaseStatusTypes.DISCARD && (
          <SectionField label="Cancellation reason" contentWidth={{ xs: 12 }} required>
            <FormattedText as="p">{lease.cancellationReason}</FormattedText>
          </SectionField>
        )}

        <SectionField label="Account type" labelWidth={{ xs: 3 }} contentWidth={{ xs: 5 }}>
          {lease.paymentReceivableType.description}
        </SectionField>
        <Row>
          <Col>
            <SectionField label="Commencement" labelWidth={{ xs: 6 }}>
              {prettyFormatDate(lease.startDate)}
            </SectionField>
          </Col>
          <Col>
            <SectionField label="Expiry">
              <StyledReminderContent>
                {prettyFormatDate(lease.expiryDate)}
                {exists(lease.expiryDate) && (
                  <ReminderContainer
                    keyDate={lease.expiryDate}
                    keyDateLabel="Original Agreement Expiry"
                    notificationType={ApiGen_CodeTypes_NotificationTypes.L_ORIG_AGMT_EXPDT}
                    notificationSource={{ leaseId: lease.id }}
                    View={ReminderView}
                  />
                )}
              </StyledReminderContent>
            </SectionField>
          </Col>
        </Row>
        <SectionField label="Month to Month" labelWidth={{ xs: 3 }}>
          {booleanToYesNoString(lease.isMonthToMonth)}
        </SectionField>
        {lease.fileStatusTypeCode.id === ApiGen_CodeTypes_LeaseStatusTypes.TERMINATED && (
          <>
            <SectionField
              label="Termination"
              labelWidth={{ xs: 3 }}
              tooltip={
                <TooltipIcon
                  toolTipId="lease-termination-tooltip"
                  toolTip="The expiry date of the last agreement if by effluxion of time or the early termination date for cause"
                  placement="right"
                />
              }
            >
              {prettyFormatDate(lease.terminationDate)}
            </SectionField>
            <SectionField label="Termination reason" labelWidth={{ xs: 3 }}>
              <FormattedText as="p">{lease.terminationReason}</FormattedText>
            </SectionField>
          </>
        )}
        {lease?.project?.projectPersons?.map((teamMember, index) => (
          <SectionField label="Project team member" key={`project-team-${index}`}>
            <StyledLink
              target="_blank"
              rel="noopener noreferrer"
              to={`/contact/P${teamMember?.personId}`}
            >
              <span>{formatApiPersonNames(teamMember?.person)}</span>
              <FaExternalLinkAlt className="ml-2" size="1rem" />
            </StyledLink>
          </SectionField>
        ))}
      </Section>

      {lease?.paymentReceivableType?.id !== ApiGen_CodeTypes_LeasePaymentReceivableTypes.RCVBL && (
        <Section header="Progress Statuses">
          <SectionField label="Appraisal">
            {lease.fileAppraisalStatusTypeCode?.description ?? ''}
          </SectionField>
          <SectionField label="Legal survey">
            {lease.fileLegalSurveyStatusTypeCode?.description ?? ''}
          </SectionField>
        </Section>
      )}
    </>
  );
};

export default LeaseDetailView;

const StyledReminderContent = styled.div`
  display: flex;
  flex-direction: row;
  align-items: top;
  gap: 1.2rem;
`;
