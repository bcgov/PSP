import { ManagementDocumentData } from '../management/management-documents.data';

// DocumentsIndex rows 1, 11 and 16 in PIMS_Testing_Data.xlsx.
export const originalPropertyDocuments: ManagementDocumentData[] = [
  {
    type: 'Appraisals/Reviews',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating automatic Appraisal/Reviews document on a lease',
    },
  },
  {
    type: 'BC assessment search',
    status: 'Draft',
    metadata: {
      CIVIC_ADDRESS: '890 Main St.',
      JURISDICTION: 'Victoria',
      ROLL_NUMBER: '123-456',
      YEAR: '2000',
    },
  },
  {
    type: 'Canada lands survey',
    status: 'Approved',
    metadata: {
      CANADA_LAND_SURVEY_NUMBER: '123-9090',
      INDIAN_RESERVE_OR_NATIONAL_PARK: 'National Park',
    },
  },
  {
    type: 'Certificate of Insurance (H0111)',
    status: 'Signed',
    metadata: {
      SHORT_DESCRIPTOR: 'Create automatic Certificate of Insurance (H0111) document',
    },
  },
  {
    type: 'Company search',
    status: 'Final',
    metadata: {
      SHORT_DESCRIPTOR: 'Create automatic Company search document',
    },
  },
  {
    type: 'Conveyance closing documents (ex: PTT forms, Form A transfer etc.)',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR:
        'Create automatic Conveyance closing documents (ex: PTT forms, Form A transfer etc.) document',
    },
  },
  {
    type: 'Professional reports (ex: engineering/environmental etc.)',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR:
        'Create automatic Professional reports (ex: engineering/environmental etc.) document',
    },
  },
  {
    type: 'Tax notices and assessments',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Create automatic Tax notification document',
    },
  },
  {
    type: 'Title search / Historical title',
    status: 'Draft',
    metadata: {
      OWNER: 'Christian Brooke',
      PID: '098-888-9090',
      TITLE_NUMBER: '123-099880-RG',
    },
  },
];
export const propertyActivityDocuments: ManagementDocumentData[] = [
  {
    type: 'Approval/sign-off',
    status: 'Final',
    metadata: {
      SHORT_DESCRIPTOR: 'Approval digital file attached',
    },
  },
  {
    type: 'Form 8 - Notice of advanced payment',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a document within a Management File',
    },
  },
  {
    type: 'Form 1 - Notice of expropriation',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a Form 1 - Notice of expropriation within a Management File',
    },
  },
  {
    type: 'Notice of possible entry (H0224)',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a Notice of possible entry digital document',
    },
  },
  {
    type: 'Other Land Agreement (Indemnity Letter, Letter of Intended Use, Assumption Agreement, etc)',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR:
        'Create a new Other Land Agreement (Indemnity Letter, Letter of Intended Use, Assumption Agreement, etc) Document in a Disposition File',
    },
  },
  {
    type: 'Owner agreement/offer',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a newOwner agreement/offer Document in a Management File',
    },
  },
  {
    type: 'Privy council',
    status: 'Signed',
    metadata: {
      YEAR_PRIVY_COUNCIL_NUMBER: '1979',
    },
  },
  {
    type: 'Temporary license for construction access (H0074)',
    status: 'Final',
    metadata: {
      SHORT_DESCRIPTOR:
        'Temporary license for construction access (H0074) within an automated Management File',
    },
  },
  {
    type: 'Transfer of administration',
    status: 'Amended',
    metadata: {
      DATE_SIGNED: '1990-01-01',
      MOTI_FILE_NUMBER: '3456-000',
      PROPERTY_IDENTIFIER: 'PID: 098-789-666',
      ROAD_NAME: 'White Rock Main Road',
      TRANSFER_NUMBER: '12333HJK0000',
    },
  },
  {
    type: 'Form 9 - Vesting notice (Form 9)',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a Form 9 - Vesting notice (Form 9) for Management File',
    },
  },
];
export const relatedPropertyDocuments: ManagementDocumentData[] = [
  {
    type: 'Appraisals/Reviews',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Property Digital Documents',
    },
  },
  {
    type: 'BC assessment search',
    status: 'Draft',
    metadata: {
      CIVIC_ADDRESS: '11900 Hornby St.',
      JURISDICTION: 'Burnaby',
      ROLL_NUMBER: '1233-000',
    },
  },
  {
    type: 'Canada lands survey',
    status: 'Approved',
    metadata: {
      CANADA_LAND_SURVEY_NUMBER: '128989-00',
      INDIAN_RESERVE_OR_NATIONAL_PARK: 'Stanley park',
    },
  },
];
