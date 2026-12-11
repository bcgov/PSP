import { expect, test } from '@playwright/test';
import { AcquisitionListPage } from '../../../pages/acquisition/acquisition-list.page';
import { PagedTable } from '../../../pages/layout/paged-table';

test('Acquisition Files list renders, sorts and filters the workbook file', async ({ page }) => {
  test.setTimeout(120_000);
  await new AcquisitionListPage(page).goto();
  const table = new PagedTable(page, page.getByTestId('acquisitionFilesTable'));
  const reset = page.getByTestId('reset-button');
  const search = page.locator('#search-button');
  const mode = page.locator('#input-searchBy');
  const name = page.getByPlaceholder('Acquisition file number or name or historical file number');
  const status = page.locator('#input-acquisitionFileStatusTypeCode');
  await expect(page.getByRole('heading', { name: /Acquisition Files/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Create|Add.*Acquisition/i })).toBeVisible();
  for (const control of [
    reset,
    search,
    mode,
    name,
    status,
    page.getByPlaceholder('Enter an address'),
    page.getByPlaceholder('Ministry or alternate project name or number'),
    page.getByPlaceholder('Owner'),
    table.size,
    table.next,
  ]) {
    await expect(control).toBeVisible();
  }
  await table.expectColumns([
    'Acquisition file #',
    'Historical file #',
    'Acquisition file name',
    'MOTT region',
    'Projects',
    'Civic address / PID / PIN',
    'Status',
  ]);
  for (const size of [5, 10, 20, 50, 100]) {
    await table.setSize(size);
    await expect(table.rows).toHaveCount(size);
  }
  for (const [column, index] of [
    ['fileNumber', 0],
    ['legacyFileNumber', 1],
    ['fileName', 2],
  ] as const) {
    await table.expectSortChangesFirstRow(column, index, '/acquisitionfiles/search');
  }
  await reset.click();
  await table.expectNextPageChangesFirstRow(0);
  await reset.click();
  await mode.selectOption({ label: 'PID' });
  await page.getByPlaceholder('Enter a PID').fill('003-549-551');
  await name.fill('Acquisition from Jonathan Doe');
  await status.selectOption({ label: 'Cancelled' });
  await search.click();
  await expect(table.rows).toHaveCount(0);

  await reset.click();
  await name.fill('Update Automated Acquisition File Details');
  await status.selectOption({ label: 'Active' });
  await search.click();
  const row = table.rows.first();
  await expect(row.getByRole('link').first()).toBeVisible();
  for (const [index, value] of [
    [1, '123-8888-00'],
    [2, 'Update Automated Acquisition File Details'],
    [3, 'Northern Region'],
    [4, '5500202 Chapman Creek Bridge Flares'],
    [8, 'Active'],
  ] as const) {
    await expect(row.getByRole('cell').nth(index)).toHaveText(value);
  }
});
