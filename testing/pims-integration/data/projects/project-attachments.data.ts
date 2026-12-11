import { ManagementDocumentData } from '../management/management-documents.data';

// Source: DocumentsIndex rows 8 and 9 in PIMS_Testing_Data.xlsx.
export const projectDocuments: ManagementDocumentData[] = [
  {
    type: 'Briefing notes',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a new Brifing notes to a project',
    },
  },
  {
    type: 'Correspondence',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a new Correspondence to a project',
      CIVIC_ADDRESS: '1818 Cornwell St.',
      DATE: '2028-04-19',
      OWNER: 'Will Smith',
      PROPERTY_IDENTIFIER: 'VIC788980',
    },
  },
  {
    type: 'Financial records (invoices, journal vouchers, received cheques etc.)',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a new Financial records to a project',
    },
  },
  {
    type: 'MoTT plan',
    status: 'Draft',
    metadata: {
      FILE_NUMBER: '18-0909-19200',
      LEGAL_SURVEY_PLAN_NUMBER: 'HJK6776',
      MOTI_FILE_NUMBER: '02-098888-A',
      MOTI_PLAN_NUMBER: 'MOTI-78888',
      PUBLISHED_DATE: '2019-10-19',
      RELATED_GAZETTE: '8900 Gazz',
    },
  },
  {
    type: 'Other',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a Other type of digital document to a project',
      PROPERTY_IDENTIFIER: '098-090-566',
      PIN: '7190089',
    },
  },
  {
    type: 'PA plans / Design drawings',
    status: 'Signed',
    metadata: {
      LEGAL_SURVEY_PLAN_NUMBER: '2347987',
      MOTI_PLAN_NUMBER: '344545-09',
      PLAN_NUMBER: '89-0356-GAF',
      PLAN_REVISION: 'v2.0 on September 15th 1999',
      PROJECT_NUMBER: 'The Vast new Mall',
      PROJECT_NAME: '099-79888',
    },
  },
  {
    type: 'Photos / Images / Video',
    status: 'Final',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Photos Images Digital File',
      CIVIC_ADDRESS: '1079 McDonald St.',
      DATE: '1988-06-07',
      OWNER: 'Michelle Owens',
      PROPERTY_IDENTIFIER: 'KLM77790',
      LEGAL_SURVEY_PLAN_NUMBER: '123-Testing',
      MOTI_FILE_NUMBER: '01-09876-006',
      MOTI_PLAN_NUMBER: '344545-10',
    },
  },
  {
    type: 'Spending authority approval (SAA)',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR: 'Inserting a Spending authority approval (SAA) to a project',
    },
  },
  {
    type: 'Surplus property declaration',
    status: 'Cancelled',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Surplus digital document',
    },
  },
];
export const updatedProjectDocument: ManagementDocumentData = {
  type: 'Briefing notes',
  status: 'None',
  metadata: {
    SHORT_DESCRIPTOR: 'Updating a new Brifing notes in a project',
  },
};

export const projectNotes = [
  'Automation Functional Testing for notes on Projects - Note 1',
  'Automation Functional Testing for notes on Projects - Note 2',
  'Automation Functional Testing for notes on Projects - Note 3',
  'Automation Functional Testing for notes on Projects - Note 4',
  'Automation Functional Testing for notes on Projects - Note 5',
  'Automation Functional Testing for notes on Projects - Note 6',
  'Automation Functional Testing for notes on Projects - Note 7',
  'Automation Functional Testing for notes on Projects - Note 8',
  'Automation Functional Testing for notes on Projects - Note 9',
  'Automation Functional Testing for notes on Projects - Note 10',
  'Automation Functional Testing for notes on Projects - Note 11',
  'Automation Functional Testing for notes on Projects - Note 12',
];
export const updatedProjectNote =
  'Automation Functional Testing for notes on Projects - Updating a note';
