export interface AcquisitionDetailData {
  name: string;
  status: string;
  region: string;
  type: string;
  project?: [string, string];
  product?: [string, string];
  selects: Record<string, string>;
  text: Record<string, string>;
  dates: Record<string, string>;
  progress: string[];
  takes: string[];
  team: { role: string; name: string; primary?: string }[];
  owners: {
    organization: boolean;
    primary: boolean;
    values: Record<string, string>;
    address: string[];
    country?: string;
    province?: string;
    city?: string;
    postal?: string;
    otherCountry?: string;
  }[];
  solicitor?: string;
  primary?: string;
  representative?: string;
}
// AcquisitionFiles rows 1, 2, 17, 22 and 23, with their TeamMembers and AcquisitionOwners rows.
export const acquisitionDetails: Record<number, AcquisitionDetailData> = {
  '1': {
    name: 'Automated Acquisition File - Details',
    status: 'Hold',
    region: 'South Coast Region',
    type: 'Consensual Agreement',
    project: ['5512570', 'Highway 1 Widening - 216th Street Interchange'],
    product: ['12570LANG', 'TOWNSHIP OF LANGLEY'],
    selects: {
      fundingTypeCode: 'Major Projects',
      appraisalStatusType: 'Not required',
      legalSurveyStatusType: 'Received',
      expropiationRiskStatusType: 'Medium',
      acquisitionPhysFileStatusType: 'Active',
    },
    text: {
      legacyFileNumber: '123-8888-00',
      physicalFileDetails: 'Physical File details test',
      ownerRepComment: 'Inserting owners in an automated Acquisition File',
      'noticeOfClaim.comment': 'Some Notices of claims comments',
    },
    dates: {
      assignedDate: 'Sep 1, 2023',
      deliveryDate: 'Dec 27, 2023',
      estimatedCompletionDate: 'Jan 20, 2025',
      possessionDate: 'Feb 20, 2026',
      'noticeOfClaim.receivedDate': 'Dec 12, 2025',
    },
    progress: ['Acquired by others', 'Preliminary design stage'],
    takes: ['Partial Acquisition', 'Licence'],
    team: [
      {
        role: 'MoTT Solicitor',
        name: 'Devin Smith',
      },
      {
        role: 'Expropriation agent',
        name: 'Carol A Swift',
      },
      {
        role: 'Negotiation agent',
        name: 'Alejandro Sanchez',
      },
      {
        role: 'Property coordinator',
        name: 'TestingOrganisation',
        primary: 'Praveen Kumar',
      },
      {
        role: 'Property analyst',
        name: 'ISLAND SAVINGS TEST CREDIT UNION',
        primary: 'SHINDO GREWAL',
      },
    ],
    owners: [
      {
        organization: false,
        primary: false,
        values: {
          givenName: 'Juan',
          lastNameAndCorpName: 'Manrique',
          contactEmailAddress: 'juan.manrique@test.ca',
          contactPhoneNumber: '4568853286',
        },
        address: ['1595 WEST 10TH AVENUE'],
        country: 'Canada',
        province: 'British Columbia',
        city: 'Vancouver',
        postal: 'V7X H8K',
      },
      {
        organization: true,
        primary: true,
        values: {
          lastNameAndCorpName: 'Big Balloons Corp.',
          otherName: 'Balloons for Fun!',
          incorporationNumber: 'BC123456788',
          registrationNumber: 'REG-0909150',
          contactEmailAddress: 'info@balloons.com',
          contactPhoneNumber: '2348876890',
        },
        address: ['1768 NORTH 18TH AVENUE', 'OFFICE 1266', 'BUZZER 123'],
        country: 'Other',
        city: 'Brisbane',
        postal: '4000',
        otherCountry: 'Australia',
      },
    ],
    solicitor: '0948523 B.C.LTD.',
    primary: 'Amin Devji',
    representative: 'Cyril Charles Bubar',
  },
  '2': {
    name: 'Update Automated Acquisition File Details',
    status: 'Active',
    region: 'Northern Region',
    type: 'Section 6 Expropriation',
    project: ['5500202', 'Chapman Creek Bridge Flares'],
    product: ['550020201', 'Product for Chapman Creek'],
    selects: {
      fundingTypeCode: 'Federal',
      appraisalStatusType: 'Ordered',
      legalSurveyStatusType: 'Out for Signatures',
      expropiationRiskStatusType: 'Low',
    },
    text: {
      legacyFileNumber: '123-8888-00',
      physicalFileDetails: 'Updating physical file details',
      ownerRepComment: 'Editing existing Acquisition File',
      'noticeOfClaim.comment': 'Updating comments from the previous claims',
    },
    dates: {
      assignedDate: 'Apr 15, 2026',
      deliveryDate: 'Jan 27, 2024',
      estimatedCompletionDate: 'Feb 20, 2025',
      possessionDate: 'Mar 20, 2025',
      'noticeOfClaim.receivedDate': 'Dec 21, 2025',
    },
    progress: ['No longer required'],
    takes: ['By dedication'],
    team: [
      {
        role: 'Property agent',
        name: 'Amanda Helen Gaylard',
      },
    ],
    owners: [
      {
        organization: true,
        primary: false,
        values: {
          lastNameAndCorpName: '225 INVESTMENTS LTD',
          registrationNumber: '123-0009',
          contactEmailAddress: 'info@investments.ca',
          contactPhoneNumber: '6780909654',
        },
        address: ['19049 LOUGHEED HWY'],
        country: 'Canada',
        province: 'British Columbia',
        city: 'PITT MEADOWS',
        postal: 'V3Y 2J6',
      },
    ],
    solicitor: 'Manuel Rodriguez',
    representative: 'Catherine Seel',
  },
  '17': {
    name: 'Automated Acquisition File from pin',
    status: 'Draft',
    region: 'Southern Interior Region',
    type: 'Section 6 Expropriation',
    selects: {
      acquisitionPhysFileStatusType: 'Archive - Offsite',
    },
    text: {},
    dates: {},
    progress: [],
    takes: [],
    team: [
      {
        role: 'Property agent',
        name: 'Amanda Helen Gaylard',
      },
    ],
    owners: [
      {
        organization: true,
        primary: false,
        values: {
          lastNameAndCorpName: '225 INVESTMENTS LTD',
          registrationNumber: '123-0009',
          contactEmailAddress: 'info@investments.ca',
          contactPhoneNumber: '6780909654',
        },
        address: ['19049 LOUGHEED HWY'],
        country: 'Canada',
        province: 'British Columbia',
        city: 'PITT MEADOWS',
        postal: 'V3Y 2J6',
      },
    ],
    solicitor: 'Elizabeth Manuel',
  },
  '22': {
    name: 'Automated Acquisition File - Sub-files',
    status: 'Active',
    region: 'Southern Interior Region',
    type: 'Section 6 Expropriation',
    project: ['5512570', 'Highway 1 Widening - 216th Street Interchange'],
    product: ['12570LANG', 'TOWNSHIP OF LANGLEY'],
    selects: {
      fundingTypeCode: 'Federal',
    },
    text: {},
    dates: {},
    progress: [],
    takes: [],
    team: [
      {
        role: 'MoTT Solicitor',
        name: 'Joe Ellicott',
      },
    ],
    owners: [
      {
        organization: true,
        primary: true,
        values: {
          lastNameAndCorpName: 'Minimum Test Inc',
          incorporationNumber: 'BC00009123',
          contactEmailAddress: 'min.test@test.com',
          contactPhoneNumber: '7080009876',
        },
        address: ['123 Davie St.', 'Office 456'],
        country: 'Canada',
        province: 'British Columbia',
        city: 'Vancouver',
        postal: 'V2X 8J9',
      },
    ],
  },
  '23': {
    name: 'Automated Acquisition File - First Sub-file',
    status: 'Active',
    region: 'Southern Interior Region',
    type: 'Section 6 Expropriation',
    project: ['5512570', 'Highway 1 Widening - 216th Street Interchange'],
    product: ['12570LANG', 'TOWNSHIP OF LANGLEY'],
    selects: {
      fundingTypeCode: 'BCTFA',
      appraisalStatusType: 'Received',
      legalSurveyStatusType: 'Not required',
      expropiationRiskStatusType: 'Nil',
      acquisitionPhysFileStatusType: 'Archive - Offsite',
      subfileInterestTypeCode: 'Crossing Permit',
    },
    text: {
      legacyFileNumber: '122-9090-02',
      ownerRepComment: 'Inserting owners comments on a subfile',
    },
    dates: {
      assignedDate: 'Apr 20, 2023',
      deliveryDate: 'Apr 20, 2026',
      estimatedCompletionDate: 'Jan 20, 2025',
      possessionDate: 'Jun 21, 2025',
    },
    progress: ['PA plan received', 'Negotiating'],
    takes: ['Permanent SRW', 'Access closure'],
    team: [
      {
        role: 'MoTT Solicitor',
        name: 'Devin Smith',
      },
      {
        role: 'Expropriation agent',
        name: 'Carol A Swift',
      },
    ],
    owners: [
      {
        organization: false,
        primary: false,
        values: {
          givenName: 'Juan',
          lastNameAndCorpName: 'Manrique',
          contactEmailAddress: 'juan.manrique@test.ca',
          contactPhoneNumber: '4568853286',
        },
        address: ['1595 WEST 10TH AVENUE'],
        country: 'Canada',
        province: 'British Columbia',
        city: 'Vancouver',
        postal: 'V7X H8K',
      },
      {
        organization: true,
        primary: true,
        values: {
          lastNameAndCorpName: 'Big Balloons Corp.',
          otherName: 'Balloons for Fun!',
          incorporationNumber: 'BC123456788',
          registrationNumber: 'REG-0909150',
          contactEmailAddress: 'info@balloons.com',
          contactPhoneNumber: '2348876890',
        },
        address: ['1768 NORTH 18TH AVENUE', 'OFFICE 1266', 'BUZZER 123'],
        country: 'Other',
        city: 'Brisbane',
        postal: '4000',
        otherCountry: 'Australia',
      },
    ],
    solicitor: 'Praveen Kumar',
    primary: 'Ana Agner',
    representative: 'Alla Nadia Svirskaya',
  },
};
