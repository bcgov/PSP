import type { ManagementDocumentData } from '../management/management-documents.data';

// DispositionFiles data row 10, with digital document data rows 12 and 13.
export const dispositionDocuments: ManagementDocumentData[] = [
  {
    type: 'Certificate of compliance',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Create automatic document in a Property Management Tab',
    },
  },
  {
    type: 'Enhanced referral records',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR:
        'Create The Referral Record for both incoming and outgoing referrals for a Property Management',
    },
  },
  {
    type: 'First Nations Strength of Claim Report',
    status: 'Signed',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a First Nations Strength of Claim Report digital document',
    },
  },
  {
    type: 'Miscellaneous notes (LTSA)',
    status: 'Final',
    metadata: {
      PID: '876-890-431',
    },
  },
  {
    type: 'Notice of claims/Litigation documents',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR:
        'Creating a Notice of claims/Litigation documents for a Property Management File',
    },
  },
  {
    type: 'Order in Council (OIC)',
    status: 'Cancelled',
    metadata: {
      OIC_NUMBER: '89997',
      OIC_ROUTE_NUMBER: 'Route 0225',
      OIC_TYPE: 'OIC Test',
      ROAD_NAME: 'The Amazing Translink road',
      YEAR: '1997',
    },
  },
  {
    type: 'Purchase and Sale Agreement',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Purchase and Sale Agreement digital document',
    },
  },
  {
    type: 'Record of negotiation',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Record of negotiation digital file',
    },
  },
  {
    type: 'Release of claims',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Release of claims digital file',
    },
  },
];
export const editedDispositionDocument = {
  type: 'Transfer of administration',
  status: 'Signed',
  metadata: {
    ROAD_NAME: 'The happy road',
    DATE_SIGNED: '2000-10-01',
    MOTI_FILE_NUMBER: '7899-000',
    TRANSFER_NUMBER: '1237878GH78988',
  },
};
