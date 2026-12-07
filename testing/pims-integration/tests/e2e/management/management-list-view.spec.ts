import { test, expect } from '../../../fixtures/management.fixtures';
import { ManagementListPage } from '../../../pages/management/management-list.page';

test('verifies Management Files list filters, sorting, paging and file content', async ({
  page,
  managementWithNoticeOfClaim,
  managementSummaryPage,
}) => {
  test.setTimeout(120_000);
  await page.getByTitle('Edit management file', { exact: true }).click();
  await page.locator('#input-fileStatusTypeCode').selectOption({ label: 'Draft' });
  await page.locator('#input-legacyFileNum').fill(managementWithNoticeOfClaim.historicalReference);
  await page.getByTestId('save-button').click();
  await expect(managementSummaryPage.fileDetailsTab).toBeVisible();
  await expect(page.getByTestId('management-status')).toHaveText('Draft');
  await expect(page.getByTestId('management-legacy-file-number')).toHaveText(
    managementWithNoticeOfClaim.historicalReference
  );
  const list = new ManagementListPage(page, 'files');
  await list.goto();
  await expect(page.getByRole('heading', { name: 'Management Files' })).toBeVisible();
  for (const selector of [
    '#input-searchBy',
    '#input-address',
    '#input-fileNameOrNumberOrReference',
    '#input-managementFileStatusCode',
    '#input-managementFilePurposeCode',
    '#input-projectNameOrNumber',
    '#multiselect-regions',
    '#search-button',
    '#reset-button',
  ]) {
    await expect(page.locator(selector).first()).toBeVisible();
  }
  await expect(page.getByPlaceholder('Team Member', { exact: true })).toBeVisible();
  for (const heading of [
    'Mgmt. file #',
    'File name',
    'MOTT region',
    'Historical file #',
    'Project',
    'Purpose',
    'Team members',
    'Civic address / PID / PIN',
    'Status',
  ]) {
    await expect(
      list.table.getByRole('columnheader', { name: heading, exact: true })
    ).toBeVisible();
  }

  for (const size of [5, 10]) {
    await list.setPageSize(size);
    await expect(list.rows).toHaveCount(size);
  }
  await list.setPageSize(20);
  await expect(list.pageSize).toHaveValue('20');
  await expect(list.rows.first()).toBeVisible();
  await expect.poll(() => list.rows.count()).toBeLessThanOrEqual(20);

  for (const [column, index] of [
    ['fileName', 1],
    ['legacyFileNum', 3],
    ['managementFilePurposeTypeCode', 5],
    ['managementFileStatusTypeCode', 8],
  ] as const) {
    await list.expectSortChangesFirstRow(column, index);
  }

  await list.setPageSize(5);
  await expect(list.rows).toHaveCount(5);
  await list.expectNextPageChangesFirstRow();
  await list.expectNoMatchesForCancelledFile();

  await list.reset.click();
  await list.status.selectOption({ label: 'Draft' });
  await list.searchByFile(managementWithNoticeOfClaim.fileName);
  await expect(list.rows).toHaveCount(1);
  const result = list.rows.first();
  await expect(result.getByRole('link')).toBeVisible();
  await expect(result.getByRole('cell').nth(1)).toHaveText(managementWithNoticeOfClaim.fileName);
  await expect(result.getByRole('cell').nth(3)).toHaveText(
    managementWithNoticeOfClaim.historicalReference
  );
  await expect(result.getByRole('cell').nth(5)).toHaveText(/agricult/i);
  await expect(result.getByRole('cell').last()).toHaveText('Draft', { ignoreCase: true });
});

test('verifies Management Activities list filters, sorting and paging', async ({ page }) => {
  test.setTimeout(120_000);
  const list = new ManagementListPage(page, 'activities');
  await list.goto();
  await expect(page.getByRole('heading', { name: 'Management Activities' })).toBeVisible();
  for (const selector of [
    '#input-searchBy',
    '#input-address',
    '#input-fileNameOrNumberOrReference',
    '#input-activityStatusCode',
    '#input-activityTypeCode',
    '#input-managementFileStatusCode',
    '#input-managementFilePurposeCode',
    '#input-projectNameOrNumber',
    '#search-button',
    '#reset-button',
  ]) {
    await expect(page.locator(selector).first()).toBeVisible();
  }
  for (const heading of [
    'Description',
    'Mgmt. file #',
    'File name',
    'MOTT region',
    'Historical file #',
    'Civic address / PID / PIN',
    'Type',
    'Sub-type',
    'Status',
  ]) {
    await expect(
      list.table.getByRole('columnheader', { name: heading, exact: true })
    ).toBeVisible();
  }
  await expect(page.getByTestId('excel-icon-overview')).toBeVisible();
  await expect(page.getByTestId('excel-icon-invoices')).toBeVisible();

  for (const size of [5, 10, 20, 50, 100]) {
    await list.setPageSize(size);
    await expect(list.rows).toHaveCount(size);
  }
  for (const [column, index] of [
    ['fileName', 2],
    ['activityType', 6],
    ['activityStatus', 8],
  ] as const) {
    await list.expectSortChangesFirstRow(column, index);
  }
  await list.setPageSize(5);
  await expect(list.rows).toHaveCount(5);
  await list.expectNextPageChangesFirstRow();
  await list.expectNoMatchesForCancelledFile();
});
