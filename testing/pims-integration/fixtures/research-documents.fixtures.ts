interface ResearchDocument {
  type: string;
  status: string;
  metadata: Record<string, string>;
}

export const metadataLocators: Record<string, string> = {
  DISTRICT_LOT_NUMBER: 'metadata-input-DISTRICT_LOT_NUMBER',
  ELECTORAL_DISTRICT: 'metadata-input-ELECTORAL_DISTRICT',
  END_DATE: 'metadata-input-END_DATE',
  FIELD_BOOK_NUMBER_YEAR: 'metadata-input-FIELD_BOOK_NUMBER_YEAR',
  FILE_NUMBER: 'metadata-input-FILE_NUMBER',
  GAZETTE_DATE: 'metadata-input-GAZETTE_DATE',
  GAZETTE_PAGE_NUMBER: 'metadata-input-GAZETTE_PAGE_NUMBER',
  GAZETTE_PUBLISHED_DATE: 'metadata-input-GAZETTE_PUBLISHED_DATE',
  GAZETTE_TYPE: 'metadata-input-GAZETTE_TYPE',
  HIGHWAY_DISTRICT: 'metadata-input-HIGHWAY_DISTRICT',
  LAND_DISTRICT: 'metadata-input-LAND_DISTRICT',
  LEGAL_DESCRIPTION: 'metadata-input-LEGAL_DESCRIPTION',
  LEGAL_SURVEY_PLAN_NUMBER: 'metadata-input-LEGAL_SURVEY_PLAN_NUMBER',
  LTSA_SCHEDULE_FILING_NUMBER: 'metadata-input-LTSA_SCHEDULE_FILING_NUMBER',
  MOTI_PLAN_NUMBER: 'metadata-input-MOTI_PLAN_NUMBER',
  PHYSICAL_LOCATION: 'metadata-input-PHYSICAL_LOCATION',
  ROAD_NAME: 'metadata-input-ROAD_NAME',
  SECTION_NUMBER: 'metadata-input-SECTION_NUMBER',
  SHORT_DESCRIPTOR: 'metadata-input-SHORT_DESCRIPTOR',
  START_DATE: 'metadata-input-START_DATE',
};


export const researchDocuments: ResearchDocument[] = [
  {
    type: 'Condition of entry (H0443)',
    status: 'Final',
    metadata: { SHORT_DESCRIPTOR: 'Create automatic Condition of entry (H0443) document' },
  },
  { type: 'Crown grant', status: 'Amended', metadata: { CROWN_GRANT_NUMBER: 'CR-000988-890', LEGAL_DESCRIPTION: 'Crown Grant property' } },
  {
    type: 'District road register',
    status: 'Cancelled',
    metadata: {
      ELECTORAL_DISTRICT: 'Vancouver',
      HIGHWAY_DISTRICT: '100 House Test',
      ROAD_NAME: 'The Automation Road',
    },
  },
  {
    type: 'Field notes',
    status: 'None',
    metadata: {
      DISTRICT_LOT_NUMBER: '123-9090',
      FIELD_BOOK_NUMBER_YEAR: '2002-03',
      LAND_DISTRICT: 'Nanaimo',
    },
  },
  {
    type: 'First nations consultation',
    status: 'Draft',
    metadata: { SHORT_DESCRIPTOR: 'Creating an automatic First Nation Consultation document' },
  },
  {
    type: 'Form 12',
    status: 'Approved',
    metadata: {
      GAZETTE_DATE: '2023-11-15',
      LEGAL_SURVEY_PLAN_NUMBER: '9090-987-GG',
      MOTI_PLAN_NUMBER: '1236767-AG',
      SHORT_DESCRIPTOR: 'Creating a FORM 12 automatic digital document',
    },
  },
  {
    type: 'Gazette',
    status: 'Signed',
    metadata: {
      GAZETTE_DATE: '1999-12-15',
      GAZETTE_PAGE_NUMBER: '123-section B',
      GAZETTE_PUBLISHED_DATE: '2000-09-09',
      GAZETTE_TYPE: 'Test Type',
      LEGAL_SURVEY_PLAN_NUMBER: '367273-000',
      LTSA_SCHEDULE_FILING_NUMBER: 'LTSA 09-990',
      MOTI_PLAN_NUMBER: '12334-7668',
      ROAD_NAME: 'The Gazette Test Road',
    },
  },
  {
    type: 'Historical file',
    status: 'Final',
    metadata: {
      END_DATE: '2028-10-19',
      FILE_NUMBER: '1234-0998',
      PHYSICAL_LOCATION: '3rd bookshelf to your left',
      SECTION_NUMBER: 'Article 178, 2nd paragraph',
      START_DATE: '2017-09-10',
    },
  },
  {
    type: 'Lease / License agreement',
    status: 'Cancelled',
    metadata: { SHORT_DESCRIPTOR: 'Creating a new Lease/ Licence as Digital Document' },
  },
];

export function researchDocumentFile(name: string) {
  return {
    name,
    mimeType: 'text/plain',
    buffer: Buffer.from(`Research automation fixture: ${name}`),
  };
}
