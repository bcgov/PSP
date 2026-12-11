import { expect, Page } from '@playwright/test';
import { ProjectData } from '../../data/projects/projects.data';

function displayDate(date: string) {
  return date
    ? new Intl.DateTimeFormat('en-US', {
        timeZone: 'UTC',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(date))
    : '';
}

const projectFields = [
  ['Project name', 'projectName'],
  ['Project number', 'projectNumber'],
  ['Status', 'projectStatusType'],
  ['MOTT region', 'region'],
  ['Project summary', 'summary'],
] as const;
const projectCodes = [
  ['Cost type', 'costTypeCode'],
  ['Work activity', 'workActivityCode'],
  ['Business function', 'businessFunctionCode'],
] as const;

export class ProjectDetailsPage {
  private readonly dialog = this.page.getByRole('dialog');
  private readonly saveButton = this.page.getByRole('button', { name: 'Save', exact: true });
  private readonly addProduct = this.page.getByRole('button', {
    name: '+ Add another product',
    exact: true,
  });
  private readonly addTeam = this.page.getByTestId('add-team-member');
  private readonly details = this.page.locator('a[data-rb-event-key="projectDetails"]');

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/mapview/sidebar/project/new');
  }

  async expectCreateForm() {
    for (const [label, field] of projectFields) {
      await expect(this.page.getByText(`${label}:`, { exact: true }).first()).toBeVisible();
      await expect(this.input(field)).toBeVisible();
    }
    for (const [label, field] of projectCodes) {
      await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
      await expect(this.page.locator(`input[id="typeahead-select-${field}"]`)).toBeVisible();
    }
    await expect(
      this.page.getByRole('heading', { name: 'Associated products', exact: true })
    ).toBeVisible();
    await expect(
      this.page.getByRole('heading', { name: 'Project Management Team', exact: true })
    ).toBeVisible();
    await expect(this.addProduct).toBeVisible();
    await expect(this.addTeam).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible();
    await expect(this.saveButton).toBeVisible();
  }

  async fill(data: ProjectData, updating = false) {
    await this.input('projectName').fill(data.name);
    await this.input('projectNumber').fill(data.number);
    await this.input('projectStatusType').selectOption({ label: data.status });
    await this.input('region').selectOption({ label: data.region });
    await this.input('summary').fill(data.summary);

    for (const [, field] of projectCodes) {
      const value = data.codes[field];
      if (value) {
        await this.page.locator(`input[id="typeahead-select-${field}"]`).fill(value);
        await this.page
          .getByRole('option', {
            name: new RegExp(value.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&'), 'i'),
          })
          .first()
          .click();
      }
    }

    if (!updating) {
      await this.addProduct.click();
      for (const label of [
        'Product code',
        'Name',
        'Start date',
        'Cost estimate',
        'Objectives',
        'Scope',
      ]) {
        await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
      }
      for (const field of ['code', 'description', 'costEstimate', 'objective', 'scope']) {
        await expect(this.input(`products.0.${field}`)).toBeVisible();
      }
      await expect(this.dateInput('products.0.startDate')).toBeVisible();
      await expect(this.page.getByTitle('Delete Product', { exact: true })).toBeVisible();
      await this.page.getByTitle('Delete Product', { exact: true }).click();
      await expect(this.dialog.getByText('Remove Product', { exact: true })).toBeVisible();
      await expect(this.dialog).toContainText(
        'Deleting this product will remove it from all "Product" dropdowns. Are you certain you wish to proceed?'
      );
      await this.dialog.getByTestId('ok-modal-button').click();
    }

    for (const [index, product] of data.products.entries()) {
      const field = `products.${index}`;
      if (!updating) {
        await this.addProduct.click();
        await this.input(`${field}.code`).fill(product.code);
        await this.input(`${field}.description`).fill(product.name);
      }
      await this.setDate(`${field}.startDate`, product.start);
      await this.input(`${field}.costEstimate`).fill(product.cost);
      await this.input(`${field}.costEstimate`).press('Tab');
      if (product.cost) {
        await this.setDate(`${field}.costEstimateDate`, product.estimateDate);
      }
      await this.input(`${field}.objective`).fill(product.objective);
      await this.input(`${field}.scope`).fill(product.scope);
    }

    for (const member of data.team) {
      await this.addTeam.click();
      await this.page.getByTestId('teamMemberRow-undefined').getByTitle('Select Contact').click();
      await this.dialog.getByPlaceholder('Name', { exact: true }).fill(member);
      await this.dialog.getByTestId('contact-filter-search').click();
      const result = this.dialog
        .getByTestId('contactsTable')
        .getByRole('row')
        .filter({
          has: this.page.getByText(member, { exact: true }),
        });
      await result.getByRole('radio').check();
      await this.dialog.getByTestId('ok-modal-button').click();
    }
  }

  async edit(teamSize: number) {
    await this.page.getByTitle('Edit project', { exact: true }).click();
    for (let index = 0; index < teamSize; index++) {
      await this.page.getByTestId('team.0.remove-button').click();
      await expect(this.dialog.getByText('Remove Team Member', { exact: true })).toBeVisible();
      await expect(this.dialog).toContainText('Do you wish to remove this team member?');
      await this.dialog.getByTestId('ok-modal-button').click();
    }
  }

  async submit() {
    await this.saveButton.click();
  }

  async save(expectOverride = false) {
    await this.submit();
    if (expectOverride) {
      await expect(this.dialog.getByText('User Override Required', { exact: true })).toBeVisible();
      await expect(this.dialog).toContainText(
        'can also be found in one or more other projects. Please verify the correct product is being added'
      );
      await this.dialog.getByTestId('ok-modal-button').click();
    }
    await expect(this.details).toBeVisible();
    await expect(this.saveButton).toBeHidden();
  }

  async expectDetails(data: ProjectData) {
    await expect(this.page.getByTestId('form-title')).toBeVisible();
    await expect(this.fieldValue(this.page, 'Project:')).toHaveText(`${data.number} ${data.name}`);
    await expect(this.fieldValue(this.page, 'MOTT region')).toHaveText(data.region);
    await expect(this.page.getByText(data.status.toUpperCase(), { exact: true })).toBeVisible();
    const date = displayDate(new Date().toISOString().slice(0, 10));
    for (const label of ['Created', 'Updated']) {
      const audit = this.page.getByText(`${label}:`, { exact: true }).locator('..');
      await expect(audit).toContainText(date);
      await expect(audit.getByTestId('tooltip-icon-userNameTooltip')).toHaveText('TRANPSP1');
    }
    await expect(this.page.getByTitle('Edit project', { exact: true })).toBeVisible();
    await expect(this.fieldValue(this.page, 'Project summary')).toHaveText(data.summary);
    await expect(
      this.page.getByRole('heading', { name: 'Associated Codes', exact: true })
    ).toBeVisible();
    for (const [label, field] of projectCodes) {
      const value = this.fieldValue(this.page, label);
      await expect(value).toBeVisible();
      await expect(value).toHaveText(data.codes[field] ?? '');
    }
    const products = this.page.locator('.form-section').filter({
      has: this.page.getByRole('heading', { name: 'Associated Products', exact: true }),
    });
    await expect(products.getByText('Start Date:', { exact: true })).toHaveCount(
      data.products.length
    );
    for (const product of data.products) {
      const container = products
        .getByText(`${product.code} - ${product.name}`, { exact: true })
        .locator('..');
      const amount = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(
        Number(product.cost)
      );
      await expect(this.fieldValue(container, 'Start Date')).toHaveText(displayDate(product.start));
      await expect(this.fieldValue(container, 'Cost estimate')).toHaveText(
        `${amount} ${
          product.estimateDate
            ? `as of ${displayDate(product.estimateDate)}`
            : 'no estimate date entered'
        }`
      );
      await expect(this.fieldValue(container, 'Objectives')).toHaveText(
        product.objective || 'no objective entered'
      );
      await expect(this.fieldValue(container, 'Scope')).toHaveText(
        product.scope || 'no scope entered'
      );
    }
    const team = this.page.locator('.form-section').filter({
      has: this.page.getByRole('heading', { name: 'Project Management Team', exact: true }),
    });
    await expect(team.getByText(/^Management team member:?$/)).toHaveCount(data.team.length);
    for (const member of data.team) {
      await expect(team.getByRole('link', { name: member, exact: true })).toBeVisible();
    }
  }

  private fieldValue(scope: Page | ReturnType<Page['locator']>, label: string) {
    const text = label.endsWith(':') ? label : `${label}:`;
    return scope.getByText(text, { exact: true }).locator('xpath=../following-sibling::div');
  }

  private input(field: string) {
    return this.page.locator(`[id="input-${field}"]`);
  }

  private dateInput(field: string) {
    return this.page.locator(`[id="datepicker-${field}"]`);
  }

  private async setDate(field: string, date: string) {
    const input = this.dateInput(field);
    await input.fill(displayDate(date));
    await input.press('Tab');
  }
}
