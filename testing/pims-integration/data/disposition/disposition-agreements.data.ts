import type { AgreementData } from '../../pages/agreements/agreement.component';

// DispositionFiles data rows 16 and 17 reference Agreements data rows 8 and 9.
export const dispositionAgreements = [
  {
    status: 'Draft',
    type: 'Agreement of Purchase and Sale (Closed Road) (H179RC)',
    plan: 'Plan 005',
    days: '30',
    deposit: '2000',
    price: '150150',
    dates: {
      agreementDate: '2025-01-01',
      completionDate: '2025-03-30',
      terminationDate: '2025-03-31',
      possessionDate: '2025-04-01',
    },
  },
  {
    status: 'Draft',
    type: 'Agreement of Purchase and Sale (Closed Road) (H179RC)',
    plan: 'Plan 505',
    days: '90',
    deposit: '15000',
    price: '166000.5',
    dates: {
      agreementDate: '2025-02-02',
      completionDate: '2025-04-30',
      terminationDate: '2025-05-01',
      possessionDate: '2025-05-02',
    },
  },
] as const satisfies readonly AgreementData[];
