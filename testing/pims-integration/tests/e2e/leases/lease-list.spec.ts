import { expect, test } from '@playwright/test';
import { PagedTable } from '../../../pages/layout/paged-table';

test('Lease list renders, paginates, sorts and filters with the workbook result', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/lease/list');
  const table = new PagedTable(page, page.getByTestId('leasesTable'));
  const reset = page.getByTestId('reset-button');
  const search = page.locator('#search-button');
  const searchBy = page.locator('#input-searchBy');
  const status = page.locator('#status-selector');
  const from = page.locator('#datepicker-expiryStartDate');
  const to = page.locator('#datepicker-expiryEndDate');
  const tenant = page.getByPlaceholder('Tenant Name');
  const removeActive = status.locator('.chip').filter({ hasText: 'Active' }).getByRole('img');
  const searchAll = async () => {
    await reset.click();
    await removeActive.click();
  };
  const submit = async () => {
    await Promise.all([
      page.waitForResponse(
        (res) => res.ok() && new URL(res.url()).pathname.endsWith('/leases/search')
      ),
      search.click(),
    ]);
  };
  const setDate = async (value: string) => {
    await from.fill(value);
    await from.press('Tab');
  };

  await expect(page.getByRole('heading', { name: /Leases & Licences/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create a Lease/Licence' })).toBeVisible();
  for (const control of [
    searchBy,
    tenant,
    from,
    to,
    page.getByPlaceholder('Select Status(s)'),
    page.getByPlaceholder('Select Region(s)'),
    page.getByPlaceholder('Select Program(s)'),
    page.getByPlaceholder('Keyword'),
    page.getByTestId('excel-icon'),
    page.getByTestId('csv-icon'),
    search,
    reset,
    table.size,
    table.next,
  ]) {
    await expect(control).toBeVisible();
  }
  await table.expectColumns([
    'L-File number',
    'Expiry date',
    'Program name',
    'Tenant names',
    'Account type',
    'Civic address / PID / PIN',
    'Historical file #',
    'Status',
  ]);
  for (const size of [5, 10, 20, 50, 100]) {
    await table.setSize(size);
    await expect(table.rows).toHaveCount(size);
  }
  await searchAll();
  await submit();
  for (const [column, index] of [
    ['lFileNo', 0],
    ['expiryDate', 1],
    ['programName', 2],
    ['fileStatusTypeCode', 7],
  ] as const) {
    await table.expectSortChangesFirstRow(column, index, '/leases/search');
  }
  await reset.click();
  await table.expectNextPageChangesFirstRow(0);

  await searchAll();
  await setDate('Mar 22, 2024');
  await submit();
  await expect(table.rows.first()).toBeVisible();

  await searchAll();
  await tenant.fill('Progressive Motor Sports');
  await submit();
  await expect(table.rows.first()).toBeVisible();

  await searchAll();
  await searchBy.selectOption({ label: 'PID' });
  await page.getByPlaceholder('Enter a PID').fill('003-549-551');
  await tenant.fill('Jonathan Doe');
  await setDate('May 12, 1987');
  await submit();
  await expect(table.rows).toHaveCount(0);

  await searchAll();
  await searchBy.selectOption({ label: 'Historical File #' });
  await page.getByPlaceholder('Enter a Historical file# (LIS, PS, etc.)').fill('TestPN654');
  await submit();
  await expect(table.rows.first()).toBeVisible();

  await searchAll();
  await setDate('Mar 22, 2024');
  await submit();
  const sort = table.table.getByTestId('sort-column-lFileNo');
  for (const direction of [1, 2]) {
    await Promise.all([
      page.waitForResponse(
        (res) => res.ok() && new URL(res.url()).pathname.endsWith('/leases/search')
      ),
      sort.click(),
    ]);
    await expect(sort, `File number sort action ${direction}`).toBeVisible();
  }

  const cells = table.rows.first().getByRole('cell');
  await expect(cells.nth(0).getByRole('link')).toBeVisible();
  await expect(cells.nth(1)).toContainText('Apr 30, 2024');
  await expect(cells.nth(2)).toHaveText('Agricultural');
  await expect(cells.nth(3).getByRole('link')).toHaveCount(0);
  await expect(cells.nth(4)).toHaveText('Payable (MOTT as tenant)');
  await expect(cells.nth(7)).toHaveText('Active');
});
