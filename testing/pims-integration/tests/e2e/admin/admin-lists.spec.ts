import { expect, test } from '@playwright/test';
import { PagedTable } from '../../../pages/layout/paged-table';

test('User Management list controls, sorting, pagination and filters', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
  const table = new PagedTable(page, page.getByTestId('usersTable'));
  for (const selector of ['role', 'businessIdentifierValue', 'region', 'email', 'activeOnly']) {
    await expect(page.locator(`#input-${selector}`)).toBeVisible();
  }
  await expect(page.getByText('Active users only', { exact: true })).toBeVisible();
  await expect(page.getByTestId('excel-icon')).toBeVisible();
  const search = page.locator('#search-button');
  const reset = page.getByTestId('reset-button');
  await expect(search).toBeVisible();
  await expect(reset).toBeVisible();
  await table.expectColumns([
    'Active',
    'IDIR/BCeID',
    'First name',
    'Last name',
    'E-mail',
    'Position',
    'Roles',
    'MOTT region',
    'Last login',
  ]);

  for (const size of [5, 10, 20, 50]) {
    await table.setSize(size);
    await expect(table.rows).toHaveCount(size);
  }
  await table.setSize(100);
  await expect(table.rows.nth(50)).toBeVisible();

  for (const [column, index] of [
    ['businessIdentifierValue', 1],
    ['firstName', 2],
    ['surname', 3],
    ['email', 4],
    ['position', 5],
  ] as const) {
    await table.expectSortChangesFirstRow(column, index, '/admin/users/filter');
  }
  await table.setSize(10);
  await reset.click();
  await table.expectNextPageChangesFirstRow(1);

  await reset.click();
  const idir = page.locator('#input-businessIdentifierValue');
  await idir.fill('TRANPSP3');
  await page.locator('#input-region').selectOption({ label: 'South Coast Region' });
  await search.click();
  await expect(table.rows).toHaveCount(0);
  await reset.click();
  await idir.fill('TRANPSP1');
  await search.click();
  await expect(table.rows).toHaveCount(1);
  await expect(table.rows.getByRole('link', { name: 'TRANPSP1', exact: true })).toBeVisible();
  await reset.click();
});

test('Financial Codes list controls, sorting, pagination and filters', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/admin/financial-code/list');
  await expect(page.getByRole('heading', { name: /Financial Codes/ })).toBeVisible();
  const table = new PagedTable(page, page.getByTestId('FinancialCodeTable'));
  const search = page.locator('#search-button');
  const reset = page.getByTestId('reset-button');
  const type = page.locator('#input-financialCodeType');
  const code = page.getByPlaceholder('Code value or description');
  for (const control of [
    search,
    reset,
    type,
    code,
    page.getByText('Show expired codes', { exact: true }),
    page.getByRole('button', { name: 'Add a Financial Code' }),
  ]) {
    await expect(control).toBeVisible();
  }
  await table.expectColumns([
    'Code value',
    'Code description',
    'Code type',
    'Effective date',
    'Expiry date',
  ]);
  for (const size of [5, 10, 20, 50, 100]) {
    await table.setSize(size);
    await expect(table.rows).toHaveCount(size);
  }
  for (const [column, index] of [
    ['code', 0],
    ['description', 1],
    ['type', 2],
    ['effectiveDate', 3],
  ] as const) {
    await table.expectSortChangesFirstRow(column, index, '/admin/financial-codes');
  }
  await table.setSize(10);
  await reset.click();
  await table.expectNextPageChangesFirstRow(0);

  for (const label of [
    'Business function',
    'Cost types',
    'Work activity',
    'Chart of accounts',
    'Financial activity',
    'Responsibility',
    'Yearly financial',
  ]) {
    await type.selectOption({ label });
    await search.click();
    await expect(table.rows.first().getByRole('cell').nth(2)).toHaveText(label);
  }
  await reset.click();
  await code.fill('AUTO-TSTFINCODE');
  await search.click();
  await expect(code).toHaveValue('AUTO-TSTFINCODE');
});
