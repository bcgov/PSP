import { ManagementDocumentData } from '../management/management-documents.data';

// DocumentsIndex rows 1, 4, 5 and 7.
export const leaseDocuments: ManagementDocumentData[] = [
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
export const leaseDocumentUpdate = {
  type: 'Briefing notes',
  status: 'Signed',
  metadata: {
    SHORT_DESCRIPTOR: 'Updating existing Lease Digital Document to Brief notes type',
  },
};
export const acquisitionDocuments: ManagementDocumentData[] = [
  {
    type: 'Affidavit of service',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Automatic Affidavit of service document in an Acquisition File',
    },
  },
  {
    type: 'Agricultural Land Commission (ALC)',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Create a Agricultural Land Commission (ALC) in an Acquisition File',
      APPLICATION_NUMBER: '123-0909-7777',
    },
  },
  {
    type: 'Form 5 - Approval of expropriation',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR: 'Automatic Form 5 - Approval of expropriation in an Acquisition File',
    },
  },
  {
    type: 'Compensation cheque',
    status: 'Signed',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a Compensation Cheque document type',
    },
  },
  {
    type: 'Compensation requisition (H-120)',
    status: 'Final',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a Compensation requisition (H-120) in an Acquisition file',
    },
  },
  {
    type: 'Land Act Tenure/Reserves',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR:
        'Automatic Applications and final Land Act Tenure Reserves (Sections 15/16/17) in an Acquisition File',
      REFAG_DOC_NUMBER: 'Agent 123-0999',
      REFAG_LANDFILE_NUMBER: 'Lands: 12900',
    },
  },
  {
    type: 'Legal correspondence (ex: to AG/external lawyers)',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR: 'Legal correspondence (ex: to AG/external lawyers) digital document',
    },
  },
  {
    type: 'Legal survey plan',
    status: 'None',
    metadata: {
      LEGAL_SURVEY_PLAN_NUMBER: '123-95567',
      MOTI_PLAN_NUMBER: '1889-0999',
      PLAN_NUMBER: '8900-UHJ-0999',
    },
  },
  {
    type: 'LTSA documents and plans (except title search)',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Automatic LTSA documents and plans (except title search) digital document',
    },
  },
  {
    type: 'Ministerial order',
    status: 'Approved',
    metadata: {
      DATE_SIGNED: '2000-11-20',
      MO_NUMBER: 'MO-909887',
      MOTI_FILE_NUMBER: 'MF-7867-00',
      PROPERTY_IDENTIFIER: 'LMS89988',
      ROAD_NAME: 'The blonde and white road',
    },
  },
  {
    type: 'Form 7 - Notice of abandonement',
    status: 'Signed',
    metadata: {
      SHORT_DESCRIPTOR: 'Notice of abandonment - automated tests',
    },
  },
];
export const acquisitionDocumentUpdate = {
  type: 'Appraisals/Reviews',
  status: 'Final',
  metadata: {
    SHORT_DESCRIPTOR: 'Update an existing document into Appraisal type',
  },
};
