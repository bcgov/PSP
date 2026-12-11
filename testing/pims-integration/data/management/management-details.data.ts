export interface ManagementDetailsData {
  status: 'Draft' | 'Cancelled';
  projectCode: string;
  projectName: string;
  product: string;
  funding: string;
  reference: string;
  purpose: string;
  details: string;
  region: string;
  date: string;
  comment: string;
  team: { role: string; contact: string; primaryContact?: string }[];
}

export const draftManagementDetails: ManagementDetailsData = {
  status: 'Draft',
  projectCode: '5500100',
  projectName: 'Darrell Bay Ferry Terminal',
  product: '5500100-01 Darrell Bay Ferry Terminal Prod 1',
  funding: 'Federal',
  reference: 'MANFILE-001',
  purpose: 'MOTT use',
  details: 'Additional testing details - creating new Management File',
  region: 'South Coast Region',
  date: 'Nov 21, 2025',
  comment: 'NOC Comments',
  team: [
    { role: 'Contractor', contact: 'TestingOrganisation', primaryContact: 'Praveen Kumar' },
    { role: 'MoTT staff', contact: 'Abdulsultan Somani' },
  ],
};

export const editedManagementDetails: ManagementDetailsData = {
  status: 'Cancelled',
  projectCode: '5504830',
  projectName: 'SOUTH FRASER PERIMETER ROAD',
  product: '04830 SOUTH FRASER PERIMETER ROAD',
  funding: 'TI Corp',
  reference: 'MANFILE-0001',
  purpose: 'Residential rentals',
  details: 'Additional testing details - updating new Management File',
  region: 'Northern Region',
  date: 'Nov 22, 2025',
  comment: 'Updating NOC Comments',
  team: [{ role: 'Contractor', contact: 'Adolf Max Eishelberger' }],
};
