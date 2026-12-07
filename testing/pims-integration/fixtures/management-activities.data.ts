export interface ActivityInvoiceData {
  number: string;
  date: string;
  description: string;
  pretax: number;
  gst: number;
  pst: number;
  total: number;
}

export interface ManagementActivityData {
  type: string;
  subtype: string;
  status: string;
  commencement: string;
  completion?: string;
  description: string;
  ministryContacts: string[];
  requestor: string;
  externalContacts: string[];
  serviceProvider: string;
  invoices: ActivityInvoiceData[];
  totals: Pick<ActivityInvoiceData, 'pretax' | 'gst' | 'pst' | 'total'>;
}

export const investigation: ManagementActivityData = {
  type: 'Investigation/Report',
  subtype: 'Appraisal',
  status: 'Not started',
  commencement: 'Nov 27, 2024',
  description: 'Automated Activity 1 for MF Activity Tab',
  ministryContacts: ['Albert Elmar Klimmer'],
  requestor: 'Lily Victoria Pannell',
  externalContacts: ['6088856 CANADA INC.', 'ABHA BALDEO', 'Adolf Max Eishelberger'],
  serviceProvider: 'Yvonne Havener',
  totals: { pretax: 15087211.7, gst: 754360.59, pst: 1056093.91, total: 16897666.2 },
  invoices: [
    {
      number: '0000-001',
      date: 'Jan 09, 2024',
      description: 'Automated invoice 000-001 for Activity in a Management File',
      pretax: 9500.97,
      gst: 475.05,
      pst: 665.07,
      total: 10641.09,
    },
    {
      number: '0009-0090',
      date: 'Sep 09, 2024',
      description: 'Automated invoice 0009-0090 for Activity in a Management File',
      pretax: 155.84,
      gst: 7.79,
      pst: 0,
      total: 163.63,
    },
    {
      number: '1223-0009',
      date: 'Oct 11, 2024',
      description: 'Automated invoice 1223-0009 for Activity in a Management File',
      pretax: 15077554.89,
      gst: 753877.74,
      pst: 1055428.84,
      total: 16886861.48,
    },
  ],
};

export const landlordImprovements: ManagementActivityData = {
  type: "Landlord's Improvements",
  subtype: 'Premises',
  status: 'Cancelled',
  commencement: 'Dec 04, 2024',
  completion: 'Apr 13, 2025',
  description: 'Automated Activity 2 for MF Activity Tab',
  ministryContacts: ['Zabihollah BEHIN'],
  requestor: 'David H Demitor',
  externalContacts: ['ALBERT SYLVESTER RICHMOND', 'Alfred Garnette Pancake', 'Andrea Krenn'],
  serviceProvider: 'Yoshiko Ito',
  totals: { pretax: 1830, gst: 91.5, pst: 3.5, total: 1925 },
  invoices: [
    {
      number: '8989-000',
      date: 'Jan 02, 2025',
      description: 'Automated invoice 8989-000 for Activity in a Management File',
      pretax: 1780,
      gst: 89,
      pst: 0,
      total: 1869,
    },
    {
      number: '7878-00978',
      date: 'Nov 11, 2024',
      description: 'Automated invoice 7878-00978 for Activity in a Management File',
      pretax: 50,
      gst: 2.5,
      pst: 3.5,
      total: 56,
    },
  ],
};

export const utilityBills: ManagementActivityData = {
  type: 'Utility bills',
  subtype: 'Sewer and Water',
  status: 'Not started',
  commencement: 'Dec 05, 2024',
  description: 'Automated updated Activity for a MF',
  ministryContacts: ['Chow Yung-Heng Henry'],
  requestor: 'Chien Hsin Yue',
  externalContacts: ['April Holly Funk'],
  serviceProvider: 'YU CHIEN WU',
  totals: { pretax: 127.9, gst: 6.4, pst: 0, total: 134.3 },
  invoices: [
    {
      number: '7800-00098',
      date: 'Dec 12, 2024',
      description: 'Update an existing activity',
      pretax: 127.9,
      gst: 6.4,
      pst: 0,
      total: 134.3,
    },
  ],
};
