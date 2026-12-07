export type ContactKind = 'Individual' | 'Organization';

interface ContactMethod {
  index: number;
  value: string;
  label: string;
  display: string;
}

export interface ContactAddress {
  lines: string[];
  city?: string;
  province?: string;
  provinceDisplay?: string;
  cityProvince?: string;
  country: string;
  otherCountry?: string;
  postal?: string;
}

export interface ContactData {
  fields: Record<string, string>;
  organization?: string;
  methods: Partial<Record<'email' | 'phone', ContactMethod[]>>;
  addresses: Record<string, ContactAddress>;
}

// Source: IndividualContacts and OrganizationContacts in PIMS_Testing_Data.xlsx.
export const contactCases: {
  kind: ContactKind;
  rows: [number, number];
  create: ContactData;
  update: ContactData;
}[] = [
  {
    kind: 'Organization',
    rows: [1, 2],
    create: {
      fields: {
        name: 'Automation Test Corp II',
        alias: 'AutoCorpII',
        incorporationNumber: 'BC78990',
        comment: 'Automated complete Organization Contact creation',
      },
      methods: {
        email: [
          {
            index: 0,
            value: 'info@testcorp.fr',
            label: 'Work email',
            display: 'Work',
          },
          {
            index: 1,
            value: 'contact@testcorp.fr',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(778) 323-0988',
            label: 'Work phone',
            display: 'Work',
          },
          {
            index: 1,
            value: '(778) 323-0989',
            label: 'Facsimile machine',
            display: 'Fax',
          },
        ],
      },
      addresses: {
        mailingAddress: {
          lines: ['2889 E 12th Ave', '#650', 'Buzzer 189'],
          city: 'Vancouver',
          province: 'British Columbia',
          provinceDisplay: 'BC',
          cityProvince: 'Vancouver BC',
          country: 'Canada',
          postal: 'V5M 4T5',
        },
        propertyAddress: {
          lines: ['One Apple Park Way', 'Sector 198-0', 'Office 1897'],
          city: 'Cupertino',
          province: 'California',
          cityProvince: 'Cupertino CA',
          country: 'United States of America',
          postal: '94014',
        },
        billingAddress: {
          lines: ['BD de Parc.', 'Nbr 122', 'Office 2323'],
          city: 'Coupvray',
          cityProvince: 'Coupvray',
          country: 'Other',
          otherCountry: 'France',
          postal: '77700',
        },
      },
    },
    update: {
      fields: {
        comment: 'Automated update on complete Organization contact',
      },
      methods: {
        email: [
          {
            index: 1,
            value: 'info@testcorp.ca',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(779) 700-3000',
            label: 'Work phone',
            display: 'Work',
          },
        ],
      },
      addresses: {},
    },
  },
  {
    kind: 'Organization',
    rows: [3, 4],
    create: {
      fields: {
        name: 'Automation Test Corp III',
        comment: 'Automated required only Organization Contact to be updated',
      },
      methods: {
        email: [
          {
            index: 0,
            value: 'contact@testcorp.com',
            label: 'Work email',
            display: 'Work',
          },
          {
            index: 1,
            value: 'johns@testcorp.com',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(604) 999-9000',
            label: 'Work mobile phone',
            display: 'Mobile',
          },
          {
            index: 1,
            value: '(604) 605-9000',
            label: 'Facsimile machine',
            display: 'Fax',
          },
        ],
      },
      addresses: {
        mailingAddress: {
          lines: ['123 Sun Avenue'],
          city: 'Surrey',
          province: 'British Columbia',
          provinceDisplay: 'BC',
          cityProvince: 'Surrey BC',
          country: 'Canada',
          postal: 'V6Z 3S5',
        },
      },
    },
    update: {
      fields: {
        name: 'Automation Test Corp III',
        alias: 'AutoCorpIII',
        incorporationNumber: 'BC8999098',
        comment: 'Automated existing organization - updated',
      },
      methods: {
        email: [
          {
            index: 1,
            value: 'info@testcorpinc.ca',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(604) 999-9001',
            label: 'Work mobile phone',
            display: 'Mobile',
          },
        ],
      },
      addresses: {
        propertyAddress: {
          lines: ['678 Alfonso de la Legua', 'Oficina 22'],
          city: 'Lima',
          cityProvince: 'Lima',
          country: 'Other',
          otherCountry: 'Peru',
          postal: 'Lima 18',
        },
      },
    },
  },
  {
    kind: 'Individual',
    rows: [1, 2],
    create: {
      fields: {
        firstName: 'Anne',
        middleNames: 'Elizabeth',
        surname: 'Lee',
        preferredName: 'Anne Lee',
        comment: 'Automation complete Individual contact creation',
      },
      methods: {
        email: [
          {
            index: 0,
            value: 'anne.lee@telus.ca',
            label: 'Work email',
            display: 'Work',
          },
          {
            index: 1,
            value: 'anne.lee@test.ca',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(778) 200-2000',
            label: 'Work mobile phone',
            display: 'Mobile',
          },
          {
            index: 1,
            value: '(236) 323-0988',
            label: 'Facsimile machine',
            display: 'Fax',
          },
        ],
      },
      addresses: {
        mailingAddress: {
          lines: ['123-5667 Main St.', 'Office 556', 'Buzzer 234'],
          city: 'Bellevue',
          province: 'Washington',
          provinceDisplay: 'WA',
          cityProvince: 'Bellevue WA',
          country: 'United States of America',
          postal: '98004',
        },
        propertyAddress: {
          lines: ['Av. Fray Antonio Alcalde 10', 'Zona Centro', 'Dpto 103'],
          city: 'Guadalajara',
          province: 'Mexico',
          cityProvince: 'Guadalajara MX',
          country: 'Mexico',
          postal: '44100',
        },
        billingAddress: {
          lines: ['136 Exford St.', 'Apt 203B', 'Room 205'],
          city: 'Brisbane',
          cityProvince: 'Brisbane',
          country: 'Other',
          otherCountry: 'Australia',
          postal: '4000',
        },
      },
      organization: 'BC Hydro and Telus',
    },
    update: {
      fields: {
        comment: 'Update complete Individual contact',
      },
      methods: {
        phone: [
          {
            index: 1,
            value: '(236) 900-7000',
            label: 'Facsimile machine',
            display: 'Fax',
          },
        ],
      },
      addresses: {},
    },
  },
  {
    kind: 'Individual',
    rows: [3, 4],
    create: {
      fields: {
        firstName: 'Maria',
        middleNames: 'Alexandra',
        surname: 'Lopez',
        preferredName: 'Alexandra',
        comment: 'Automation complete Individual contact creation with Other addresses only',
      },
      methods: {
        email: [
          {
            index: 0,
            value: 'maria_lopez@canadacoins.com',
            label: 'Work email',
            display: 'Work',
          },
          {
            index: 1,
            value: 'maria_lopez@test.com',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(604) 900-0002',
            label: 'Work phone',
            display: 'Work',
          },
          {
            index: 1,
            value: '(604) 444-8989',
            label: 'Personal phone',
            display: 'Landline',
          },
        ],
      },
      addresses: {
        mailingAddress: {
          lines: ['7890 Boundary St.'],
          city: 'Melbourne',
          province: 'VIC',
          cityProvince: 'Melbourne',
          country: 'Other',
          otherCountry: 'Australia',
          postal: '3500',
        },
        propertyAddress: {
          lines: ['Gral. Manuel Baquedano 015', 'Oficina 718'],
          city: 'Antofagasta',
          cityProvince: 'Antofagasta',
          country: 'Other',
          otherCountry: 'Chile',
          postal: '10089',
        },
        billingAddress: {
          lines: ['Av. Pardo y Aliaga 675', 'Piso 13', 'Oficina 1326'],
          city: 'Lima',
          cityProvince: 'Lima',
          country: 'Other',
          otherCountry: 'Peru',
          postal: 'Lima 23',
        },
      },
      organization: '11105 BRIDGE ROAD HOLDINGS LTD.',
    },
    update: {
      fields: {
        comment: 'Update complete Individual contact with "Other" addresses',
      },
      methods: {},
      addresses: {
        propertyAddress: {
          lines: ['Gral. Manuel Baquedano 079'],
          city: 'Antofagasta',
          cityProvince: 'Antofagasta',
          country: 'Other',
          otherCountry: 'Chile',
          postal: '10089',
        },
      },
    },
  },
  {
    kind: 'Individual',
    rows: [5, 6],
    create: {
      fields: {
        firstName: 'Selina',
        surname: 'White',
        comment: 'Automation required only individual contact to update',
      },
      methods: {
        email: [
          {
            index: 0,
            value: 'selina.white@yahoo.com',
            label: 'Work email',
            display: 'Work',
          },
          {
            index: 1,
            value: 'selina.white2@hotmail.com',
            label: 'Personal email',
            display: 'Personal',
          },
        ],
        phone: [
          {
            index: 0,
            value: '(236) 555-8900',
            label: 'Personal mobile phone',
            display: 'Home',
          },
          {
            index: 1,
            value: '(778) 567-9876',
            label: 'Personal phone',
            display: 'Landline',
          },
        ],
      },
      addresses: {
        mailingAddress: {
          lines: ['7890 Yew St.', 'Apt 311'],
          city: 'Kitsilano',
          province: 'British Columbia',
          provinceDisplay: 'BC',
          cityProvince: 'Kitsilano BC',
          country: 'Canada',
          postal: 'V8Z 2B7',
        },
      },
    },
    update: {
      fields: {
        firstName: 'Selina',
        surname: 'White',
        comment: 'Updated individual Contact',
      },
      methods: {
        phone: [
          {
            index: 1,
            value: '(778) 567-5555',
            label: 'Personal phone',
            display: 'Landline',
          },
        ],
      },
      addresses: {
        billingAddress: {
          lines: ['7891 Yew St.', 'Apt 1231'],
          city: 'Kitsilano',
          province: 'British Columbia',
          cityProvince: 'BC',
          country: 'Canada',
          postal: 'V8Z 2B7',
        },
      },
    },
  },
];
