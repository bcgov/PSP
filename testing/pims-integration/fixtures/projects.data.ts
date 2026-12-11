import { randomUUID } from 'node:crypto';

export function projectRecord(row: number, suffix = randomUUID().slice(0, 8)) {
  const data = projectCases[row - 1];
  return {
    ...data,
    name: `${data.name} PW ${suffix}`,
    number: `${data.number}-${suffix}`,
    products: data.products.map((product) => ({ ...product, code: `${product.code}-${suffix}` })),
  };
}

interface ProjectProduct {
  code: string;
  name: string;
  start: string;
  estimateDate: string;
  cost: string;
  objective: string;
  scope: string;
}

export interface ProjectData {
  name: string;
  number: string;
  status: string;
  region: string;
  summary: string;
  codes: Partial<Record<'costTypeCode' | 'workActivityCode' | 'businessFunctionCode', string>>;
  team: string[];
  products: ProjectProduct[];
}

// Source: Projects and ProjectsProducts in PIMS_Testing_Data.xlsx.
export const projectCases: ProjectData[] = [
  {
    name: 'Automation Project 02',
    number: 'AU-0002',
    status: 'Cancelled (CA)',
    region: 'Southern Interior Region',
    summary: 'Project created by Automation Testing - 1 products associated',
    codes: {
      costTypeCode: 'TRAINING',
    },
    team: ['Allison E Morton', 'Elizabeth Allison Jopp', 'Jean Allison Krebs'],
    products: [
      {
        code: 'UNIQUE-0001',
        name: 'Unique Product from Project 3',
        start: '2023-05-29',
        estimateDate: '2023-05-30',
        cost: '150',
        objective: 'Testing of a project with 1 product',
        scope: '',
      },
    ],
  },
  {
    name: 'Automation Project 03',
    number: 'AU-0003',
    status: 'Consolidated (CNCN)',
    region: 'Northern Region',
    summary: 'Project created by Automation Testing - no products associated',
    codes: {
      workActivityCode: 'OPERATING CONTRACTS',
    },
    team: [],
    products: [],
  },
  {
    name: 'Automation Project 04',
    number: 'AU-0004',
    status: 'Completed (CO)',
    region: 'Northern Region',
    summary: 'Project created by Automation Testing - 10 products associated',
    codes: {
      businessFunctionCode: 'COVID19',
    },
    team: [],
    products: [
      {
        code: 'MULTI-0001',
        name: 'Product 1 for AU-0004',
        start: '2020-01-01',
        estimateDate: '2020-01-02',
        cost: '89.95',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0002',
        name: 'Product 2 for AU-0004',
        start: '2020-02-01',
        estimateDate: '2020-02-02',
        cost: '77.89',
        objective: '',
        scope: 'Several products associated to 1 project',
      },
      {
        code: 'MULTI-0003',
        name: 'Product 3 for AU-0004',
        start: '2020-03-01',
        estimateDate: '2020-03-02',
        cost: '123.44',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0004',
        name: 'Product 4 for AU-0004',
        start: '2020-04-01',
        estimateDate: '2020-04-02',
        cost: '320.12',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0005',
        name: 'Product 5 for AU-0004',
        start: '2020-05-01',
        estimateDate: '2020-05-02',
        cost: '1500',
        objective: '',
        scope: '',
      },
      {
        code: 'MULTI-0006',
        name: 'Product 6 for AU-0004',
        start: '2020-06-01',
        estimateDate: '2020-06-02',
        cost: '2.89',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0007',
        name: 'Product 7 for AU-0004',
        start: '2020-07-01',
        estimateDate: '2020-07-02',
        cost: '5.9',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0008',
        name: 'Product 8 for AU-0004',
        start: '2020-08-01',
        estimateDate: '2020-08-02',
        cost: '6',
        objective: '',
        scope: 'Several products associated to 1 project',
      },
      {
        code: 'MULTI-0009',
        name: 'Product 9 for AU-0004',
        start: '2020-09-01',
        estimateDate: '2020-09-02',
        cost: '0.89',
        objective: 'Testing a project with several products',
        scope: '',
      },
      {
        code: 'MULTI-0010',
        name: 'Product 10 for AU-0004',
        start: '2020-10-01',
        estimateDate: '2020-10-02',
        cost: '10',
        objective: 'Testing a project with several products',
        scope: '',
      },
    ],
  },
  {
    name: 'Automation Project 01',
    number: 'AU-0001',
    status: 'Active (AC)',
    region: 'South Coast Region',
    summary: 'Project created by Automation Testing - 3 products associated',
    codes: {
      costTypeCode: 'SALARY',
      workActivityCode: 'FACILITIES REPAIR & MAINTENANCE',
      businessFunctionCode: 'COVID19',
    },
    team: [
      'Allison Kay Cameron',
      'Robert Arthur Meredith',
      'Carmen Jacobson',
      'Catharina Theodora Cornelia Maria Goossen-Jacobs',
    ],
    products: [
      {
        code: 'AU-0001-01',
        name: 'Automated Product 001',
        start: '2023-01-12',
        estimateDate: '2023-01-12',
        cost: '100',
        objective: 'Regression Testing - create new products within a project',
        scope: 'Most common cases of creating a product',
      },
      {
        code: 'AU-0001-02',
        name: 'Automated Product 002',
        start: '2023-02-12',
        estimateDate: '2023-02-12',
        cost: '150.99',
        objective: 'Regression Testing - create new products within a project',
        scope: 'Most common cases of creating a product',
      },
      {
        code: 'AU-0001-03',
        name: 'Automated Product 003',
        start: '2023-03-12',
        estimateDate: '2023-03-12',
        cost: '170.79',
        objective: 'Regression Testing - create new products within a project',
        scope: 'Most common cases of creating a product',
      },
    ],
  },
  {
    name: 'Automation Project 01',
    number: 'UPAU-0001',
    status: 'On Hold (HO)',
    region: 'South Coast Region',
    summary: 'Project updated by Automation Testing - 3 products associated',
    codes: {},
    team: ['Doris Evelyn Jacobson'],
    products: [
      {
        code: 'UPAU-0001-01',
        name: 'Automated Product 001 - updated',
        start: '2023-01-12',
        estimateDate: '2023-02-12',
        cost: '120',
        objective: 'Updated material product',
        scope: 'Updated new scope - Testing',
      },
      {
        code: 'UPAU-0001-02',
        name: 'Automated Product 002 - updated',
        start: '2023-01-12',
        estimateDate: '2023-02-12',
        cost: '150.75',
        objective: '',
        scope: '',
      },
      {
        code: 'UPAU-0001-03',
        name: 'Automated Product 003 -updated',
        start: '2023-01-12',
        estimateDate: '2023-02-12',
        cost: '289',
        objective: '',
        scope: '',
      },
    ],
  },
  {
    name: 'Automation Project 05',
    number: 'AU-0005',
    status: 'Active (AC)',
    region: 'South Coast Region',
    summary: 'Minimum required project information to test documents',
    codes: {},
    team: [],
    products: [],
  },
  {
    name: 'Automation Project 06',
    number: 'AU-0006',
    status: 'Active (AC)',
    region: 'South Coast Region',
    summary: 'Minimum required project information to test notes',
    codes: {},
    team: [],
    products: [],
  },
  {
    name: 'Automation Project 07',
    number: 'AU-0007',
    status: 'Active (AC)',
    region: 'Southern Interior Region',
    summary: 'Project created by Automation to link with existing product',
    codes: {
      costTypeCode: 'VEHICLES',
      workActivityCode: 'DESIGN',
      businessFunctionCode: 'TOLLING',
    },
    team: [],
    products: [
      {
        code: 'AU-0001-01',
        name: 'Automated Product 001',
        start: '2023-01-12',
        estimateDate: '2023-01-12',
        cost: '100',
        objective: 'Regression Testing - create new products within a project',
        scope: 'Most common cases of creating a product',
      },
    ],
  },
];
