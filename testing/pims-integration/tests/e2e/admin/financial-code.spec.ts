import { expect, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { PagedTable } from '../../../pages/layout/paged-table';

const baseCode = {
  type: 'Work activity',
  description: 'This is a Test Financial Code created by Automated programming',
  order: '10',
};

class FinancialCodesPage {
  readonly table = new PagedTable(this.page, this.page.getByTestId('FinancialCodeTable'));
  readonly save = this.page.getByRole('button', { name: 'Save', exact: true });
  private readonly cancel = this.page.getByRole('button', { name: 'Cancel', exact: true });

  constructor(private readonly page: Page) {}

  async add() {
    await this.page.goto('/admin/financial-code/list');
    await this.page.getByRole('button', { name: 'Add a Financial Code' }).click();
    await expect(this.page.getByRole('heading', { name: 'Create Financial Code' })).toBeVisible();
  }

  async expectForm() {
    for (const field of ['code', 'description', 'displayOrder']) {
      await expect(this.page.locator(`#input-${field}`)).toBeVisible();
    }
    for (const date of ['effectiveDate', 'expiryDate']) {
      await expect(this.page.locator(`#datepicker-${date}`)).toBeVisible();
    }
    for (const label of [
      'Code type:',
      'Code value:',
      'Code description:',
      'Effective date:',
      'Expiry date:',
      'Display order:',
    ]) {
      await expect(this.page.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(this.cancel).toBeVisible();
    await expect(this.save).toBeVisible();
  }

  async fill(code: string, description: string, creating: boolean) {
    if (creating) {
      await this.page.locator('#input-type').selectOption({ label: baseCode.type });
      await this.page.locator('#input-displayOrder').fill(baseCode.order);
    }
    await this.page.locator('#input-code').fill(code);
    await this.page.locator('#input-description').fill(description);
  }

  async discard() {
    await this.cancel.click();
    const dialog = this.page.getByRole('dialog');
    await expect(dialog).toContainText('Confirm Changes');
    await expect(dialog).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await expect(dialog).toContainText('Do you want to proceed?');
    await dialog.getByTestId('ok-modal-button').click();
    await expect(this.table.table).toBeVisible();
  }

  async filter(code: string) {
    await this.page.getByTestId('reset-button').click();
    await this.page.locator('#input-showExpiredCodes').check();
    await this.page.getByPlaceholder('Code value or description').fill(code);
    await this.page.locator('#search-button').click();
  }

  async edit(code: string) {
    await this.table.rows.getByRole('link', { name: code, exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Update Financial Code' })).toBeVisible();
  }
}

test('creates, cancels and edits a Financial Code', async ({ page }) => {
  const data = new FinancialCodesPage(page);
  const code = `AUTO-TSTFINCODE-${randomUUID().slice(0, 5)}`;
  const updated = `${baseCode.description} - Edited automated form`;
  await data.add();
  await data.expectForm();
  await data.save.click();
  for (const error of [
    'Code type is required',
    'Code value is required',
    'Code description is required',
  ]) {
    await expect(page.getByText(error, { exact: true })).toBeVisible();
  }
  await data.fill(code, baseCode.description, true);
  await data.discard();
  await data.filter(code);
  await expect(data.table.rows).toHaveCount(0);

  await data.add();
  await data.fill(code, baseCode.description, true);
  await data.save.click();
  await expect(data.table.table).toBeVisible();
  await data.filter(code);
  await expect(data.table.rows).toHaveCount(1);
  await data.edit(code);
  await data.expectForm();
  await data.fill(code, updated, false);
  await data.discard();
  await data.filter('Non-existent');
  await expect(data.table.rows).toHaveCount(0);
  await data.filter(code);
  await expect(
    data.table.rows.getByRole('cell', { name: baseCode.description, exact: true })
  ).toBeVisible();
  await data.edit(code);
  await data.fill(code, updated, false);
  await data.save.click();
  await expect(data.table.table).toBeVisible();
  await data.filter(code);
  await expect(data.table.rows).toHaveCount(1);
  await expect(data.table.rows.getByRole('cell', { name: updated, exact: true })).toBeVisible();
});

test('rejects a duplicate Financial Code', async ({ page }) => {
  const data = new FinancialCodesPage(page);
  const code = `AUTO-TSTFINCODE-${randomUUID().slice(0, 5)}`;
  await data.add();
  await data.fill(code, baseCode.description, true);
  await data.save.click();
  await expect(data.table.table).toBeVisible();
  await data.add();
  await data.fill(code, baseCode.description, true);
  await data.save.click();
  await expect(page.getByText(/Cannot create duplicate financial code/)).toBeVisible();
});
