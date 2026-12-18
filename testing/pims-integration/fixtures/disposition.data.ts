import { randomUUID } from 'node:crypto';

export function requireDispositionParcel(
  env: 'PIMS_DISPOSITION_TEST_OWNED_PID' | 'PIMS_DISPOSITION_TEST_EDIT_PID'
) {
  const pid = process.env[env];
  if (
    !pid ||
    !/^\d{3}-\d{3}-\d{3}$/.test(pid) ||
    ['013-215-469', '005-565-405', '015-069-940'].includes(pid)
  ) {
    throw new Error(`Set ${env} to a test-owned inventory parcel approved for this scenario.`);
  }
  return pid;
}

export interface DispositionData {
  name: string;
  status: string;
  category: string;
  type: string;
  region: string;
  otherType?: string;
  reference?: string;
  project?: string;
  product?: string;
  funding?: string;
  assigned?: string;
  completed?: string;
  document?: string;
  otherDocument?: string;
  documentDate?: string;
  physicalStatus?: string;
  branch?: string;
  salePrice?: string;
  parcel?: string;
}

// Source: DispositionFiles and SearchProperties in PIMS_Testing_Data.xlsx.
export const dispositionRows: DispositionData[] = [
  {
    name: 'Minimum Disposition File - Automated',
    status: 'Active',
    category: 'Pending Sale',
    type: 'Open Market Sale',
    region: 'Northern Region',
    document: 'H0222',
    branch: 'Major Projects',
    salePrice: '1000000',
  },
  {
    name: 'Automated Disposition File - Details',
    status: 'Hold',
    category: 'Listed',
    type: 'Other Transfer',
    region: 'South Coast Region',
    otherType: 'Other test type',
    reference: '123-8888-00',
    project: '5522170 Lytton Airport Access',
    product: '22170 HWY 1 LYTTON AIRPORT ACCESS',
    funding: 'BCTFA',
    assigned: '2023-09-01',
    document: 'Other',
    otherDocument: 'Other documentation process',
    documentDate: '2024-02-01',
    physicalStatus: 'Active',
    branch: 'PLMB',
  },
  {
    name: 'Update Automated Disposition File Details',
    status: 'Archived',
    category: 'On Hold',
    type: 'Road Closure',
    region: 'Northern Region',
    reference: '123-8888-01',
    assigned: '2026-04-15',
  },
  {
    name: 'Automated Disposition File from pin',
    status: 'Draft',
    category: 'Sold',
    type: 'Open Market Sale',
    region: 'Southern Interior Region',
  },
  {
    name: 'Automated Disposition File - Properties',
    status: 'Active',
    category: 'Unknown',
    type: 'Other Transfer',
    region: 'South Coast Region',
    otherType: 'Testing sale',
  },
  {
    name: 'Automated Disposition File - Properties',
    status: 'Active',
    category: 'Listed',
    type: 'Road Closure',
    region: 'Northern Region',
  },
  {
    name: 'Automated Disposition File - Checklist',
    status: 'Active',
    category: 'Pre-Marketing',
    type: 'Direct Sale',
    region: 'Southern Interior Region',
  },
  {
    name: 'Automated Disposition Files - Offers and Sales',
    status: 'Active',
    category: 'Pending Sale',
    type: 'Direct Sale',
    region: 'Northern Region',
    reference: '77665544',
    physicalStatus: 'Archive - Offsite',
    branch: 'Major Projects',
    salePrice: '1000000',
  },
  {
    name: 'Automated Disposition Files - Offers and Sales',
    status: 'Active',
    category: 'Listed',
    type: 'Open Market Sale',
    region: 'South Coast Region',
    salePrice: '544900',
  },
  {
    name: 'Automated Disposition File - Digital Documents',
    status: 'Active',
    category: 'Pending Sale',
    type: 'Direct Sale',
    region: 'South Coast Region',
  },
  {
    name: 'Automated Disposition File - Notes',
    status: 'Active',
    category: 'Listed',
    type: 'Open Market Sale',
    region: 'Northern Region',
  },
  {
    name: 'Automated Disposition File - From PIN',
    status: 'Active',
    category: 'On Hold',
    type: 'Direct Sale',
    region: 'Southern Interior Region',
    parcel: '015-380-521',
  },
  {
    name: 'Automated Complete Disposition File Main Path',
    status: 'Complete',
    category: 'Sold',
    type: 'Direct Sale',
    region: 'South Coast Region',
    completed: '2025-03-28',
    salePrice: '544900',
    parcel: '013-215-469',
  },
  {
    name: 'Minimum Disposition File - Automated with errors',
    status: 'Complete',
    category: 'Pending Sale',
    type: 'Open Market Sale',
    region: 'Northern Region',
    completed: '2025-03-28',
    document: 'H0222',
    branch: 'Major Projects',
    salePrice: '544900',
    parcel: '007-080-875',
  },
  {
    name: 'Minimum Disposition File - Automated non Inventory error',
    status: 'Complete',
    category: 'Sold',
    type: 'Direct Sale',
    region: 'Northern Region',
    completed: '2025-03-28',
    salePrice: '544900',
    parcel: '012-562-602',
  },
  {
    name: 'Automated Disposition File - Create Agreement',
    status: 'Active',
    category: 'Pending Sale',
    type: 'Road Closure',
    region: 'South Coast Region',
  },
  {
    name: 'Update Automated Disposition File Agreement',
    status: 'Active',
    category: 'On Hold',
    type: 'Road Closure',
    region: 'South Coast Region',
    reference: '123-8888-01',
    assigned: '2026-04-15',
  },
];

export function dispositionRecord(row: number, suffix = randomUUID().slice(0, 8)): DispositionData {
  const source = dispositionRows[row - 1];
  return { ...source, name: `${source.name} PW ${suffix}` };
}

// TeamMembers rows 11 to 18 in PIMS_Testing_Data.xlsx.
export const dispositionTeam = [
  {
    role: 'Listing Agent',
    name: 'Abma Monica',
    kind: 'Individual',
  },
  {
    role: 'MoTT Solicitor',
    name: 'Bernadette Kent',
    kind: 'Individual',
  },
  {
    role: 'MoTT Lead',
    name: 'Charles Allan Lewis',
    kind: 'Individual',
  },
  {
    role: 'Negotiation agent',
    name: 'TestingOrganisation',
    kind: 'Organization',
    primary: 'Sue Tairaku',
  },
  {
    role: 'Property agent',
    name: 'Can Am Auctions Ltd.',
    kind: 'Organization',
    primary: 'No contacts available',
  },
  {
    role: 'Property analyst',
    name: "Hall's Tire Stores Ltd.",
    kind: 'Organization',
    primary: 'Adolf Regner',
  },
  {
    role: 'Property coordinator',
    name: 'Test West Coast Nissan Ltd.',
    kind: 'Organization',
    primary: 'No contacts available',
  },
  {
    role: 'Listing Agent',
    name: 'Aaron Dale Bregg',
    kind: 'Individual',
  },
];
