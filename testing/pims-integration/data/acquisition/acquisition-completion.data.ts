import type { AgreementData } from '../../pages/agreements/agreement.component';

// AcquisitionFiles data rows 20 and 21, Agreements data row 7, and Takes data row 7.
export const acquisitionCompletion = {
  files: {
    20: 'Automated Acquisition File - Draft Items, No Takes',
    21: 'Automated Acquisition File - In-Progress Takes',
  },
  region: 'Northern Region',
  status: 'Complete',
  deliveryDate: 'Sep 9, 2024',
  estimatedCompletionDate: 'Sep 9, 2023',
} as const;

export const draftAgreement = {
  status: 'Draft',
  type: 'Optional Lease to Accompany H-179 (P) and H-179 (T)',
  plan: 'Plan 003',
  dates: {
    agreementDate: '2023-12-05',
    completionDate: '2024-12-12',
    terminationDate: '2024-12-12',
    possessionDate: '2024-12-22',
  },
  price: '10000',
  days: '30',
  deposit: '1000',
} satisfies AgreementData;

export const inProgressTake = {
  pid: '015-210-995',
  type: 'Partial',
  status: 'In-progress',
  contamination: 'No',
  description: 'Minimum AF- Take Test',
  area: '8989.9990',
  displayedArea: '8,989.9990',
  leaseEndDate: 'Sep 9, 2020',
} as const;
