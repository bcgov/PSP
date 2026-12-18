export interface ManagementDocumentData {
  type: string;
  status: string;
  metadata: Record<string, string>;
}

export const managementDocuments: ManagementDocumentData[] = [
  {
    type: 'Certificate of compliance',
    status: 'Draft',
    metadata: { SHORT_DESCRIPTOR: 'Create automatic document in a Management File Tab' },
  },
  {
    type: 'Company search',
    status: 'Approved',
    metadata: { SHORT_DESCRIPTOR: 'Create automatic Company search on a Management File' },
  },
  {
    type: 'Correspondence',
    status: 'Amended',
    metadata: {
      CIVIC_ADDRESS: '1290 Smithe St.',
      DATE: '1990-02-24',
      OWNER: 'Sandy Rivers',
      PROPERTY_IDENTIFIER: 'LMS7899',
      SHORT_DESCRIPTOR: 'Inserting a new correspondence to a Management File',
    },
  },
  {
    type: 'District road register',
    status: 'Signed',
    metadata: {
      ELECTORAL_DISTRICT: 'Victoria',
      HIGHWAY_DISTRICT: 'Burnaby',
      ROAD_NAME: 'The Rhoghan road',
    },
  },
  {
    type: 'Field notes',
    status: 'Final',
    metadata: {
      DISTRICT_LOT_NUMBER: 'Lot 23',
      FIELD_BOOK_NUMBER_YEAR: '2023-09',
      LAND_DISTRICT: 'Delta',
    },
  },
];

export const updatedManagementDocument: ManagementDocumentData = {
  type: 'MoTT plan',
  status: 'Cancelled',
  metadata: {
    LEGAL_SURVEY_PLAN_NUMBER: 'HJ9KK0',
    MOTI_FILE_NUMBER: '09-845677-B',
    MOTI_PLAN_NUMBER: 'mot-9090',
    PUBLISHED_DATE: '2024-11-20',
    RELATED_GAZETTE: 'Gazz-9466',
  },
};
