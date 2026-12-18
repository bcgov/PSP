export interface DispositionOffer {
  status: string;
  name: string;
  date: string;
  expiry: string;
  price: string;
  note: string;
}

export interface DispositionSale {
  values: Record<string, string>;
  dates: Record<string, string>;
  offers: DispositionOffer[];
  purchasers: string[][];
  agent: (string | null)[];
  solicitor: (string | null)[];
}

// Source: DispositionFiles, DispositionOfferSale and PurchaserNames workbook sheets.
export const dispositionSales: Record<number, DispositionSale> = {
  '8': {
    values: {
      appraisedValueAmount: '1000000.99',
      bcaValueAmount: '4560',
      listPriceAmount: '4560',
      bcaRollYear: '2024',
      saleFiscalYear: '2024',
      finalSaleAmount: '1000000',
      realtorCommissionAmount: '10000',
      isGstRequired: 'Yes',
      gstCollectedAmount: '50000',
      netBookAmount: '25000',
      totalCostAmount: '12000.99',
      sppAmount: '1200',
      remediationAmount: '1988.87',
      netProceedsBeforeSppAmount: '905379.96',
      netProceedsAfterSppAmount: '904179.96',
    },
    dates: {
      appraisalDate: '2023-09-01',
      finalConditionRemovalDate: '2024-08-09',
      saleCompletionDate: '2024-07-09',
    },
    offers: [
      {
        status: 'Accepted',
        name: 'Automated Offer name 1',
        date: '2024-03-01',
        expiry: '2024-05-15',
        price: '550000',
        note: 'Test Offer Notes 1',
      },
      {
        status: 'Open',
        name: 'Automated Offer name 2',
        date: '2024-03-01',
        expiry: '2024-05-15',
        price: '550000',
        note: 'Test Offer Notes 2',
      },
    ],
    purchasers: [
      ['TestingOrganisation', 'Organization', 'Sue Tairaku'],
      ['Test West Coast Nissan Ltd.', 'Organization'],
      ['ISLAND SAVINGS TEST CREDIT UNION', 'Organization', 'SHINDO GREWAL'],
      ['Al Dommasch', 'Individual'],
      ['Al Test Radke', 'Individual'],
    ],
    agent: ['ISLAND SAVINGS TEST CREDIT UNION', 'Organization', 'Joahn Eyles'],
    solicitor: ['Aalten Richard MINERS', 'Individual', null],
  },
  '9': {
    values: {
      appraisedValueAmount: '10500.99',
      listPriceAmount: '4600',
      saleFiscalYear: '2026',
      finalSaleAmount: '544900',
      realtorCommissionAmount: '4900',
      isGstRequired: 'No',
    },
    dates: {
      appraisalDate: '2024-09-01',
      finalConditionRemovalDate: '2023-10-10',
      saleCompletionDate: '2026-12-12',
    },
    offers: [
      {
        status: 'Open',
        name: 'Automated Offer name Updated',
        date: '2024-06-20',
        expiry: '2024-05-30',
        price: '1200.5',
        note: 'Test Offer Notes Updated',
      },
    ],
    purchasers: [['ISLAND SAVINGS TEST CREDIT UNION', 'Organization', 'SHINDO GREWAL']],
    agent: ['YASUSHI NOMA', 'Individual', null],
    solicitor: ["Hall's Tire Stores Ltd.", 'Organization', 'Adolf Regner'],
  },
  '13': {
    values: {
      appraisedValueAmount: '2000000',
      bcaValueAmount: '3500',
      listPriceAmount: '4000',
      bcaRollYear: '2025',
      saleFiscalYear: '2026',
      finalSaleAmount: '544900',
      realtorCommissionAmount: '10000',
      isGstRequired: 'Yes',
      gstCollectedAmount: '25947.62',
      netBookAmount: '25000',
      totalCostAmount: '12000.99',
      sppAmount: '1200',
      remediationAmount: '1988.87',
      netProceedsBeforeSppAmount: '471951.39',
      netProceedsAfterSppAmount: '470751.39',
    },
    dates: {
      appraisalDate: '2024-10-10',
      finalConditionRemovalDate: '2023-10-10',
      saleCompletionDate: '2026-12-12',
    },
    offers: [
      {
        status: 'Accepted',
        name: 'Automated Offer name 1',
        date: '2024-03-01',
        expiry: '2024-05-15',
        price: '550000',
        note: 'Test Offer Notes 1',
      },
    ],
    purchasers: [['TestingOrganisation', 'Organization', 'Sue Tairaku']],
    agent: ['Ana Maria Castro', 'Individual', 'Royal Victoria Yacht Club'],
    solicitor: ['TRANS MOUNTAIN PIPELINE INC.', 'Organization', 'Adolf Regner'],
  },
  '14': {
    values: {
      appraisedValueAmount: '1000',
      bcaValueAmount: '5000',
      listPriceAmount: '5600',
      bcaRollYear: '2024',
      saleFiscalYear: '2024',
      finalSaleAmount: '544900',
      realtorCommissionAmount: '10000',
      isGstRequired: 'Yes',
      gstCollectedAmount: '25947.62',
      netBookAmount: '25000',
      totalCostAmount: '12000.99',
      sppAmount: '1200',
      remediationAmount: '1988.87',
      netProceedsBeforeSppAmount: '471951.39',
      netProceedsAfterSppAmount: '470751.39',
    },
    dates: {
      appraisalDate: '2024-09-10',
      finalConditionRemovalDate: '2024-08-09',
      saleCompletionDate: '2024-07-09',
    },
    offers: [
      {
        status: 'Accepted',
        name: 'Automated Offer name 1',
        date: '2024-03-01',
        expiry: '2024-05-15',
        price: '550000',
        note: 'Test Offer Notes 1',
      },
    ],
    purchasers: [['TestingOrganisation', 'Organization', 'Sue Tairaku']],
    agent: ['ISLAND SAVINGS TEST CREDIT UNION', 'Organization', 'Joahn Eyles'],
    solicitor: ['Aalten Richard MINERS', 'Individual', null],
  },
  '15': {
    values: {
      appraisedValueAmount: '1000',
      bcaValueAmount: '5000',
      listPriceAmount: '5600',
      bcaRollYear: '2024',
      saleFiscalYear: '2024',
      finalSaleAmount: '544900',
      realtorCommissionAmount: '10001',
      isGstRequired: 'Yes',
      gstCollectedAmount: '25947.62',
      netBookAmount: '25000',
      totalCostAmount: '12000.99',
      sppAmount: '1200',
      remediationAmount: '1988.87',
      netProceedsBeforeSppAmount: '471950.39',
      netProceedsAfterSppAmount: '470750.39',
    },
    dates: {
      appraisalDate: '2014-09-10',
      finalConditionRemovalDate: '2024-08-09',
      saleCompletionDate: '2024-07-09',
    },
    offers: [
      {
        status: 'Accepted',
        name: 'Automated Offer name 1',
        date: '2024-03-01',
        expiry: '2024-05-15',
        price: '550000',
        note: 'Test Offer Notes 1',
      },
    ],
    purchasers: [['TestingOrganisation', 'Organization', 'Sue Tairaku']],
    agent: ['Ana Maria Castro', 'Individual', 'Royal Victoria Yacht Club'],
    solicitor: ['TRANS MOUNTAIN PIPELINE INC.', 'Organization', null],
  },
};
