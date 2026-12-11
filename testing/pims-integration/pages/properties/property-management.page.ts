import { expect, Locator, Page } from '@playwright/test';
import { PropertyActivityData } from '../../data/properties/property-activities.data';
import { MapViewPage } from '../map-view.page';
import { ManagementActivitiesPage } from '../management/management-activities.page';
import { PagedTable } from '../layout/paged-table';

export class PropertyManagementPage {
  readonly dialog = this.page.getByRole('dialog');
  readonly table = this.page.getByTestId('adhoc-activity-list');
  readonly contacts = this.page.getByTestId('PropertyContactsTable');
  readonly add = this.page.getByTestId('add-activity-button');
  readonly editActivity = this.page.getByTitle('Edit Property Activity', { exact: true });
  readonly save = this.page.getByTestId('save-button');
  private readonly activityTools = new ManagementActivitiesPage(this.page);

  constructor(readonly page: Page) {}

  async open(pid: string) {
    const map = new MapViewPage(this.page);
    await map.goto();
    await map.searchPropertiesPanelToggle();
    const panel = map.searchPropertiesPanel;
    await panel.locator('#input-searchBy').selectOption({ label: 'PID' });
    await panel.getByPlaceholder('Enter a PID').fill(pid);
    await panel.locator('#search-button').click();
    await panel.getByTestId('pims-search-results-section').getByTestId('search-property-0').click();
    await this.page.getByRole('tab', { name: 'Management', exact: true }).click();
  }

  async expectInitial() {
    for (const title of [
      'Summary',
      'Property Contact',
      'Activities List',
      'Property File Activity Summary',
    ]) {
      await expect(this.page.getByText(title, { exact: true }).first()).toBeVisible();
    }
    for (const label of [
      'Property purpose',
      'Active Lease/Licence',
      'Utilities payable',
      'Taxes payable',
      'Additional details',
    ]) {
      await expect(this.page.getByText(`${label}:`, { exact: true }).first()).toBeVisible();
    }
    await expect(this.page.getByTestId('active-lease-information')).toHaveText('No');
    await expect(this.field('Utilities payable')).toHaveText('Unknown');
    await expect(this.field('Taxes payable')).toHaveText('Unknown');
    await expect(this.contacts).toBeVisible();
    await expect(
      this.page.getByRole('button', { name: 'Add a Contact', exact: true })
    ).toBeVisible();
    await new PagedTable(this.page, this.table).expectColumns([
      'Activity type',
      'Activity sub-type',
      'Activity status',
      'Commencement',
      'Actions',
    ]);
    const summary = this.page
      .locator('.form-section')
      .filter({ has: this.page.getByText('Property File Activity Summary', { exact: true }) });
    await expect(summary.getByTestId('tooltip-icon-property-file-activity-summary')).toBeVisible();
    await expect(summary.getByTitle('collapse-section', { exact: true })).toBeVisible();
    await new PagedTable(
      this.page,
      summary.getByTestId('mgmt-activity-list-readonly')
    ).expectColumns([
      'Activity type',
      'Activity sub-type',
      'Activity status',
      'Commencement',
      'Navigation',
    ]);
  }

  async expectActivityForm() {
    for (const id of [
      'input-activityTypeCode',
      'multiselect-activitySubtypeCodes_input',
      'input-activityStatusCode',
      'datepicker-requestedDate',
      'datepicker-completionDate',
      'input-description',
      'input-requestor.id',
      'input-serviceProvider.id',
    ]) {
      await expect(this.page.locator(`[id="${id}"]`)).toBeVisible();
    }
    for (const label of [
      'Activity type',
      'Sub-type(s)',
      'Activity status',
      'Commencement',
      'Completion',
      'Description',
      'Ministry contacts',
      'Requestor',
      'External contacts',
      'Service provider',
    ]) {
      await expect(this.page.getByText(`${label}:`, { exact: true }).first()).toBeVisible();
    }
    await expect(this.page.getByRole('button', { name: '+ Add contact', exact: true })).toHaveCount(
      2
    );
    await expect(this.page.getByTestId('add-invoice-button')).toBeVisible();
  }

  async fill(data: PropertyActivityData, description: string) {
    await this.page.locator('#input-activityTypeCode').selectOption({ label: data.type });
    const subtypes = this.page.locator('#multiselect-activitySubtypeCodes');
    const chips = subtypes.locator('.chip');
    for (let count = await chips.count(); count > 0; count--) {
      await chips.first().getByRole('img').click();
    }
    for (const type of data.subtypes) {
      await subtypes.locator('input').fill(type);
      await subtypes.getByText(type, { exact: true }).last().click();
    }
    await this.page.locator('#input-activityStatusCode').selectOption({ label: data.status });
    const date = this.page.locator('#datepicker-requestedDate');
    await date.fill(data.commencement);
    await date.press('Tab');
    await this.page.locator('#input-description').fill(description);
    for (const [group, index, names] of [
      ['ministryContacts', 0, data.ministryContacts],
      ['involvedParties', 1, data.externalContacts],
    ] as const) {
      const inputs = this.page.locator(`input[id^="input-${group}["][id$=".id"]`);
      for (let count = await inputs.count(); count > Math.max(1, names.length); count--) {
        await inputs
          .last()
          .locator('xpath=../../../..')
          .getByRole('button', { name: 'X', exact: true })
          .click();
      }
      for (const [i, name] of names.entries()) {
        const input = inputs.nth(i);
        if (!(await input.count())) {
          await this.page
            .getByRole('button', { name: '+ Add contact', exact: true })
            .nth(index)
            .click();
        }
        await this.selectContact(
          input.locator('xpath=../../..').getByTitle('Select Contact'),
          name
        );
      }
    }
    for (const [field, name] of [
      ['requestor', data.requestor],
      ['serviceProvider', data.serviceProvider],
    ]) {
      if (name) {
        await this.selectContact(
          this.page
            .locator(`[id="input-${field}.id"]`)
            .locator('xpath=../../..')
            .getByTitle('Select Contact'),
          name
        );
      }
    }
    await this.activityTools.fillInvoices(data.invoices);
  }

  async selectContact(button: Locator, name: string) {
    await button.click();
    const picker = this.dialog.filter({ hasText: 'Select Contact' });
    await picker.getByPlaceholder('Name', { exact: true }).fill(name);
    await picker.getByTestId('contact-filter-search').click();
    const row = picker.getByRole('row').filter({ has: this.page.getByText(name, { exact: true }) });
    await row.getByRole('radio').check();
    await picker.getByRole('button', { name: 'Select', exact: true }).click();
  }

  async saveActivity(method: 'POST' | 'PUT') {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) =>
          res.request().method() === method &&
          /\/properties\/\d+\/management-activities(?:\/\d+)?$/.test(new URL(res.url()).pathname)
      ),
      this.page.getByRole('button', { name: 'Save', exact: true }).click(),
    ]);
    expect(response.ok(), `Property activity save returned HTTP ${response.status()}`).toBeTruthy();
    const activity: { id: number } = await response.json();
    return String(activity.id);
  }

  async closeActivity() {
    await this.page.locator('#close-tray').click();
    await expect(this.page.getByText('Property Activity', { exact: true })).toBeHidden();
  }

  async deleteActivity(id: string) {
    const remove = this.table.getByTestId(`activity-delete-${id}`);
    await remove.click();
    await expect(this.dialog).toContainText('Confirm Delete');
    await expect(this.dialog).toContainText('Are you sure you want to delete this item?');
    await this.dialog.getByTestId('ok-modal-button').click();
    await expect(this.table.getByTestId(`activity-view-${id}`)).toHaveCount(0);
  }

  async expectActivity(data: PropertyActivityData, description: string) {
    await expect(this.page.getByText('Property Activity', { exact: true })).toBeVisible();
    await expect(this.field('Activity type')).toHaveText(data.type);
    await expect(this.field('Sub-type(s)').locator('.chip')).toHaveText(data.subtypes);
    await expect(this.field('Activity status')).toHaveText(data.status);
    await expect(this.field('Commencement')).toHaveText(data.commencement);
    await expect(this.field('Description')).toHaveText(description);
    for (const [label, names] of [
      ['Ministry contacts', data.ministryContacts],
      ['External contacts', data.externalContacts],
      ['Requestor', [data.requestor]],
      ['Service provider', [data.serviceProvider].filter(Boolean)],
    ] as const) {
      const field = this.field(label);
      await expect(field).toBeVisible();
      for (const name of names) {
        await expect(field.getByText(name, { exact: true })).toBeVisible();
      }
    }
    for (const [label, value] of [
      ['Total (before tax)', data.totals.pretax],
      ['GST amount', data.totals.gst],
      ['PST amount', data.totals.pst],
      ['Total amount', data.totals.total],
    ] as const) {
      await expect(this.field(label).last()).toHaveText(
        value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
      );
    }
  }

  activityRow(data: PropertyActivityData, id: string) {
    return this.table
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: data.type, exact: true }) })
      .filter({
        has: this.page.getByTestId(`activity-view-${id}`),
      });
  }

  async expectActivityRow(data: PropertyActivityData, id: string) {
    const row = this.activityRow(data, id);
    const cells = row.getByRole('cell');
    await expect(cells.nth(0)).toHaveText(data.type);
    for (const subtype of data.subtypes) {
      await expect(cells.nth(1)).toContainText(subtype);
    }
    await expect(cells.nth(2)).toHaveText(data.status);
    await expect(cells.nth(3)).toHaveText(data.commencement);
    await expect(row.getByTitle('property-activity view details')).toBeVisible();
  }

  field(label: string) {
    return this.page
      .getByText(`${label}:`, { exact: true })
      .locator('xpath=../following-sibling::div');
  }
}
