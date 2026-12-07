import { expect, test } from '@playwright/test';
import { PagedTable } from '../../../pages/layout/paged-table';

async function expectResults(table: PagedTable, count: number | null) {
  if (count === null) {
    await expect(table.rows.first()).toBeVisible();
  } else {
    await expect(table.rows).toHaveCount(count);
  }
}

test('Properties list has the original controls, pagination, sorts and search modes', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/properties/list');
  const table = new PagedTable(page, page.getByTestId('propertiesTable'));
  const mode = page.locator('#input-searchBy');
  const reset = page.getByTestId('reset-button');
  const search = page.locator('#search-button');
  await reset.click();
  await expect(page.getByText('PIMS Property Search', { exact: true })).toBeVisible();
  for (const control of [
    mode,
    page.getByPlaceholder('Enter a PID'),
    search,
    reset,
    page.getByPlaceholder('Select ownership status'),
    page.getByPlaceholder('Select Tenure Cleanup'),
    table.size,
    table.next,
  ]) {
    await expect(control).toBeVisible();
  }
  for (const label of ['Search By:', 'Ownership:', 'Tenure Cleanup:']) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await table.expectColumns([
    'PID',
    'PIN',
    'Historical file #',
    'Civic address',
    'Location',
    'Lot size (in ha)',
    'Ownership',
    'Tenure cleanup',
  ]);
  await expect(table.rows.first().getByTestId('view-prop-tab')).toBeVisible();
  await expect(table.rows.first().getByTestId('view-prop-ext')).toBeVisible();

  for (const size of [5, 10, 20, 50, 100]) {
    await table.setSize(size);
    await expect(table.rows).toHaveCount(size);
  }
  await table.setSize(10);
  for (const [column, index] of [
    ['Location', 4],
    ['Lot size (in\u00a0ha)', 5],
    ['Ownership', 6],
  ] as const) {
    await table.expectSortChangesFirstRow(column, index, '/properties/search');
  }
  await reset.click();
  await table.expectNextPageChangesFirstRow(0);

  // SearchProperties row 29.
  for (const [label, field, value, count] of [
    ['Address', 'address', '1239 Automated St', null],
    ['PIN', 'pin', '90054549', 1],
    ['PID', 'pid', '026-700-140', 1],
    ['Plan #', 'planNumber', 'VAP3795', null],
  ] as const) {
    await reset.click();
    await mode.selectOption({ label });
    await page.locator(`#input-${field}`).fill(value);
    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.ok() && new URL(response.url()).pathname.endsWith('/properties/search')
      ),
      search.click(),
    ]);
    await expectResults(table, count);
  }
});
