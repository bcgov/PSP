import { expect, test } from '../../../fixtures/acquisition.fixtures';

test('Acquisition Files list renders, sorts and filters the workbook file', async ({
  acquisitionListPage: list,
}) => {
  test.setTimeout(120_000);
  await list.goto();
  const table = list.results;
  await expect(list.heading).toBeVisible();
  await expect(list.createButton).toBeVisible();
  for (const control of [
    list.resetButton,
    list.searchButton,
    list.searchMode,
    list.fileNameFilter,
    list.statusFilter,
    list.addressFilter,
    list.projectFilter,
    list.ownerFilter,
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
  await list.resetButton.click();
  await table.expectNextPageChangesFirstRow(0);
  await list.resetButton.click();
  await list.searchMode.selectOption({ label: 'PID' });
  await list.pidFilter.fill('003-549-551');
  await list.fileNameFilter.fill('Acquisition from Jonathan Doe');
  await list.statusFilter.selectOption({ label: 'Cancelled' });
  await list.searchButton.click();
  await expect(table.rows).toHaveCount(0);

  await list.resetButton.click();
  await list.fileNameFilter.fill('Update Automated Acquisition File Details');
  await list.statusFilter.selectOption({ label: 'Active' });
  await list.searchButton.click();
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
