import { expect, Locator, Page } from '@playwright/test';
import {
  ActivityInvoiceData,
  ManagementActivityData,
} from '../../fixtures/management-activities.data';

export class ManagementActivitiesPage {
  readonly table: Locator;
  readonly edit: Locator;
  private readonly properties: Locator;

  constructor(private readonly page: Page) {
    this.table = page.getByTestId('mgmt-activity-list');
    this.edit = page.getByTitle('Edit File Property Activity', { exact: true });
    this.properties = page.getByTestId('selectableFileProperties');
  }

  async add() {
    await this.page.getByRole('tab', { name: 'Activities', exact: true }).click();
    await this.page.getByTestId('add-activity-button').click();
  }

  async selectProperty(parcel: string, selected = true) {
    await this.properties
      .getByRole('row')
      .filter({ hasText: parcel })
      .getByRole('checkbox')
      .setChecked(selected);
  }

  async fillDetails(data: ManagementActivityData) {
    await this.page.locator('#input-activityTypeCode').selectOption({ label: data.type });
    const subtypes = this.page.locator('#multiselect-activitySubtypeCodes');
    await subtypes.locator('input').fill(data.subtype);
    await subtypes.getByText(data.subtype, { exact: true }).last().click();
    await this.page.locator('#input-activityStatusCode').selectOption({ label: data.status });
    await this.setDate('#datepicker-requestedDate', data.commencement);
    if (data.completion) {
      await this.setDate('#datepicker-completionDate', data.completion);
    }
    await this.page.locator('#input-description').fill(data.description);
  }

  private async setDate(selector: string, value: string) {
    const input = this.page.locator(selector);
    await input.fill(value);
    await input.press('Tab');
  }

  private async selectContact(button: Locator, name: string) {
    await button.click();
    const picker = this.page.getByRole('dialog').filter({ hasText: 'Select Contact' });
    await picker.getByPlaceholder('Name', { exact: true }).fill(name);
    await picker.locator('#search-button').click();
    await picker
      .getByTestId('contactsTable')
      .getByRole('row')
      .filter({ hasText: name })
      .getByRole('radio')
      .check();
    await picker.getByRole('button', { name: 'Select', exact: true }).click();
  }

  async fillContacts(data: ManagementActivityData) {
    for (const [field, label, contacts] of [
      ['ministryContacts', 'ministry-contacts-add-link', data.ministryContacts],
      ['involvedParties', 'external-contacts-add-link', data.externalContacts],
    ] as const) {
      for (const [index, name] of contacts.entries()) {
        const target = this.page.locator(`[id="input-${field}[${index}].id"]`);
        if (!(await target.count())) {
          await this.page.getByTestId(label).click();
        }
        await this.selectContact(
          target.locator('xpath=../../..').getByTitle('Select Contact'),
          name
        );
      }
      const excess = this.page.locator(`input[id^="input-${field}["][id$=".id"]`);
      const count = await excess.count();
      for (let index = count - 1; index >= contacts.length; index--) {
        await excess
          .nth(index)
          .locator('xpath=../../../..')
          .getByRole('button', { name: 'X', exact: true })
          .click();
      }
    }
    for (const [field, name] of [
      ['requestor', data.requestor],
      ['serviceProvider', data.serviceProvider],
    ]) {
      await this.selectContact(
        this.page
          .locator(`[id="input-${field}.id"]`)
          .locator('xpath=../../..')
          .getByTitle('Select Contact'),
        name
      );
    }
  }

  async fillInvoices(invoices: ActivityInvoiceData[]) {
    const existing = this.page.getByTestId('invoice-delete-button');
    const count = await existing.count();
    for (let i = 0; i < count; i++) {
      await existing.last().click();
      await this.page
        .getByRole('dialog')
        .filter({ hasText: 'Remove Invoice' })
        .getByRole('button', { name: 'Remove', exact: true })
        .click();
    }
    for (const [index, invoice] of invoices.entries()) {
      await this.page.getByTestId('add-invoice-button').click();
      const field = (name: string) => this.page.locator(`[id="input-invoices.${index}.${name}"]`);
      await field('invoiceNum').fill(invoice.number);
      await this.setDate(`[id="datepicker-invoices.${index}.invoiceDateTime"]`, invoice.date);
      await field('description').fill(invoice.description);
      await field('pretaxAmount').fill(String(invoice.pretax));
      await field('isPstRequired').selectOption({ label: invoice.pst ? 'Yes' : 'No' });
      await expect(field('gstAmount')).toHaveValue(money(invoice.gst));
      await expect(field('pstAmount')).toHaveValue(money(invoice.pst));
      await expect(field('totalAmount')).toHaveValue(money(invoice.total));
    }
  }

  async save(externalContactCount = 0) {
    const [response] = await Promise.all([
      this.page.waitForResponse((res) => {
        const request = res.request();
        return (
          ['POST', 'PUT'].includes(request.method()) &&
          /\/managementfiles\/\d+\/management-activities(?:\/\d+)?\/?$/i.test(
            new URL(res.url()).pathname
          )
        );
      }),
      this.page.getByRole('button', { name: 'Save', exact: true }).click(),
    ]);
    expect(response.ok()).toBe(true);
    const saved: { involvedParties: unknown[] | null } = await response.json();
    expect(saved.involvedParties ?? []).toHaveLength(externalContactCount);
    await expect(this.page.getByText('File Activity', { exact: true })).toBeVisible();
  }

  async close() {
    await this.page.locator('#close-tray').click();
    await expect(this.page.getByText('File Activity', { exact: true })).toBeHidden();
  }

  row(data: ManagementActivityData) {
    return this.table
      .getByRole('row')
      .filter({
        has: this.page.getByRole('cell', { name: data.type, exact: true }),
      })
      .filter({ hasText: data.subtype });
  }

  async expectDetails(data: ManagementActivityData) {
    for (const text of [
      data.type,
      data.subtype,
      data.status,
      data.description,
      data.requestor,
      data.serviceProvider,
      ...data.ministryContacts,
    ]) {
      await expect(this.page.getByText(text, { exact: true }).last()).toBeVisible();
    }
    for (const invoice of data.invoices) {
      const header = this.page.locator('h2').filter({ hasText: invoice.description });
      await expect(header).toContainText(money(invoice.total));
      await header.locator('svg').last().click();
      const section = header.locator('..');
      await expect(section.getByText(invoice.number, { exact: true })).toBeVisible();
      await expect(section.getByText(invoice.description, { exact: true })).toBeVisible();
    }
  }
}

function money(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
