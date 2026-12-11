import { expect, Page } from '@playwright/test';
import { ContactData, ContactKind } from '../../data/contacts/contacts.data';

const addressLabels: Record<string, string> = {
  mailingAddress: 'Mailing address',
  propertyAddress: 'Property address',
  billingAddress: 'Billing address',
};

export class ContactDetailsPage {
  constructor(private readonly page: Page) {}

  async create(kind: ContactKind) {
    await this.page.goto(`/contact/new/${kind === 'Individual' ? 'P' : 'O'}`);
  }

  async fill(data: ContactData) {
    for (const [field, value] of Object.entries(data.fields)) {
      await this.input(field).fill(value);
    }
    if (data.organization) {
      await this.page.locator('input#typeahead-organization').fill(data.organization);
      await this.page.getByRole('option', { name: data.organization, exact: true }).click();
    }
    for (const kind of ['email', 'phone'] as const) {
      for (const method of data.methods[kind] ?? []) {
        const field = `${kind}ContactMethods.${method.index}`;
        const input = this.input(`${field}.value`);
        if (!(await input.isVisible())) {
          await this.page
            .getByRole('button', {
              name: kind === 'email' ? '+ Add email address' : '+ Add phone number',
              exact: true,
            })
            .click();
        }
        await input.fill(method.value);
        await this.input(`${field}.contactMethodTypeCode`).selectOption({ label: method.label });
      }
    }
    for (const [field, address] of Object.entries(data.addresses)) {
      await this.input(`${field}.streetAddress1`).fill(address.lines[0]);
      const section = this.page.locator('.form-section').filter({
        has: this.page.getByRole('heading', { name: new RegExp(addressLabels[field]) }),
      });
      for (let index = 3; index > address.lines.length; index--) {
        if (await this.input(`${field}.streetAddress${index}`).isVisible()) {
          await section.getByTestId('remove-button').click();
        }
      }
      for (const [index, line] of address.lines.slice(1).entries()) {
        const input = this.input(`${field}.streetAddress${index + 2}`);
        if (!(await input.isVisible())) {
          await section.getByRole('button', { name: '+ Add an address line', exact: true }).click();
        }
        await input.fill(line);
      }
      await this.input(`${field}.countryId`).selectOption({ label: address.country });
      if (address.otherCountry) {
        await this.input(`${field}.countryOther`).fill(address.otherCountry);
      }
      if (address.province) {
        await this.input(`${field}.provinceId`).selectOption({ label: address.province });
      }
      if (address.city) {
        await this.input(`${field}.municipality`).fill(address.city);
      }
      if (address.postal) {
        await this.input(`${field}.postal`).fill(address.postal);
      }
    }
  }

  async cancel() {
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await this.page.getByRole('dialog').getByRole('button', { name: 'Yes', exact: true }).click();
    await expect(this.page.getByTestId('contactsTable')).toBeVisible();
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(this.page).toHaveURL(/\/contact\/[OP]\d+$/);
  }

  async edit() {
    await this.page.getByTitle('Edit Contact', { exact: true }).click();
    await expect(this.page).toHaveURL(/\/edit$/);
  }

  async expectDetails(kind: ContactKind, data: ContactData, name: string) {
    const person = kind === 'Individual';
    const prefix = person ? 'contact-person' : 'contact-organization';
    await expect(this.page.getByTitle('Edit Contact', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Contact Details', { exact: true })).toBeVisible();
    await expect(this.page.getByTestId(`${prefix}-status`)).toHaveText('ACTIVE');
    await expect(
      this.page.getByTestId(`${prefix}-${person ? 'fullname' : 'organizationName'}`)
    ).toHaveText(name);
    const details = person
      ? [
          ['Preferred name', 'preferred', 'preferredName'],
          ['Linked organization', 'organization', ''],
        ]
      : [
          ['Alias', 'alias', 'alias'],
          ['Incorporation number', 'incorporationNumber', 'incorporationNumber'],
        ];
    for (const [label, testId, field] of details) {
      await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
      const value = field ? data.fields[field] : data.organization;
      if (value) {
        await expect(this.page.getByTestId(`${prefix}-${testId}`)).toHaveText(value);
      }
    }
    await expect(
      this.page.getByRole('heading', {
        name: person ? 'Contact Info' : 'Preferred Contact',
        exact: true,
      })
    ).toBeVisible();
    for (const [kind, label] of [
      ['email', 'Email:'],
      ['phone', 'Phone:'],
    ] as const) {
      await expect(this.page.getByText(label, { exact: true })).toBeVisible();
      for (const method of data.methods[kind] ?? []) {
        const value = this.page.getByTestId(`${kind}-value`).filter({ hasText: method.value });
        await expect(value).toHaveText(method.value);
        await expect(value.locator('..').locator('em')).toHaveText(method.display);
      }
    }
    await expect(this.page.getByRole('heading', { name: 'Address', exact: true })).toBeVisible();
    for (const [field, address] of Object.entries(data.addresses)) {
      const heading = this.page.getByRole('heading', { name: addressLabels[field], exact: true });
      await expect(heading).toBeVisible();
      const lines = heading
        .locator('xpath=following-sibling::*[1]')
        .getByTestId(`${prefix}-address`)
        .locator(':scope > div');
      await expect(lines).toHaveText(
        [
          ...address.lines,
          address.cityProvince ?? '',
          address.postal,
          address.otherCountry ?? address.country,
        ].filter((line): line is string => line !== undefined)
      );
    }
    await expect(this.page.getByRole('heading', { name: 'Comments', exact: true })).toBeVisible();
    await expect(this.page.getByTestId(`${prefix}-comment`)).toHaveText(data.fields.comment ?? '');
  }

  private input(field: string) {
    return this.page.locator(`[id="input-${field}"]`);
  }
}
