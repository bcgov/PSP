import { ActivityInvoiceData } from '../management/management-activities.data';

export interface PropertyActivityData {
  type: string;
  subtypes: string[];
  status: string;
  commencement: string;
  description: string;
  ministryContacts: string[];
  requestor: string;
  externalContacts: string[];
  serviceProvider: string;
  invoices: ActivityInvoiceData[];
  totals: Pick<ActivityInvoiceData, 'pretax' | 'gst' | 'pst' | 'total'>;
}

// PropertyManagementActivity rows 1–4 and ManagementPropActivityInvoice rows 1–2.
export const propertyActivities: PropertyActivityData[] = [
  {
    type: 'First Nations Consultation',
    subtypes: ['Accommodation Agreement', 'Consultation Record'],
    status: 'Not started',
    commencement: 'Nov 27, 2023',
    description: 'Automated Activity 1 for Property Management',
    ministryContacts: ['Denham Alton', 'Edward Maurice Quintal'],
    requestor: 'Alan Weller',
    externalContacts: ['Gaetz Leander'],
    serviceProvider: 'Carlyle Holdings Ltd.',
    invoices: [
      {
        number: '12345-008',
        date: 'Oct 10, 2023',
        description: 'Automated invoice 12345-008 for Management Property',
        pretax: 1236.99,
        gst: 61.85,
        pst: 86.59,
        total: 1385.43,
      },
      {
        number: '89000-123',
        date: 'Nov 11, 2023',
        description: 'Automated invoice 89000-123 for Management Property',
        pretax: 10250,
        gst: 512.5,
        pst: 0,
        total: 10762.5,
      },
    ],
    totals: {
      pretax: 11486.99,
      gst: 574.35,
      pst: 86.59,
      total: 12147.93,
    },
  },
  {
    type: 'Property Maintenance',
    subtypes: ['Demolition', 'Electrical', 'Elevator'],
    status: 'On Hold',
    commencement: 'Dec 4, 2023',
    description: 'Automated Activity 2 for Property Management',
    ministryContacts: ['Freda Mary Mattern'],
    requestor: 'Alfred Grist',
    externalContacts: ['Georgina Falt', 'Gerry Lou Mary Letendre', 'Hans Hefti'],
    serviceProvider: 'HMTQ',
    invoices: [],
    totals: {
      pretax: 0,
      gst: 0,
      pst: 0,
      total: 0,
    },
  },
  {
    type: 'Inquiry',
    subtypes: ['Expression of Interest'],
    status: 'Not started',
    commencement: 'Dec 5, 2023',
    description: 'Automated updated Activity',
    ministryContacts: ['AGATHA MACKENZIE'],
    requestor: 'Ana I Agner',
    externalContacts: ['Aileen Wilhemina Timmer'],
    serviceProvider: '280021 B.C. LTD.',
    invoices: [],
    totals: {
      pretax: 0,
      gst: 0,
      pst: 0,
      total: 0,
    },
  },
  {
    type: 'Applications/Permits',
    subtypes: ['Access', 'Development'],
    status: 'Not started',
    commencement: 'Feb 5, 2023',
    description: 'Automated activity to add Digital Documents',
    ministryContacts: ['Abdulsultan Somani'],
    requestor: 'The Corporation of the City of Victoria',
    externalContacts: [],
    serviceProvider: '',
    invoices: [],
    totals: {
      pretax: 0,
      gst: 0,
      pst: 0,
      total: 0,
    },
  },
];
