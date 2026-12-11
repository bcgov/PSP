import test, { expect } from '@playwright/test';
import { ResearchListPage } from '../../../pages/research/research-list.page';
import { ResearchCreatePage } from '../../../pages/research/research-create.page';
import { ResearchViewFileDetails } from '../../../pages/research/research-view-file-details.page';
import { researchName, researchUserId } from '../../../fixtures/research-workflow';

test('verifies research list layout, pagination, sorting and filters', async ({ page }) => {
  test.setTimeout(120_000);
  const researchListPage = new ResearchListPage(page);
  const name = researchName('List');
  const roadName = 'The Automated Road';
  await new ResearchCreatePage(page).create(name);
  const details = new ResearchViewFileDetails(page);
  await details.researchEditButton.click();
  await page.locator('#input-roadName').fill(roadName);
  await page.getByTestId('save-button').click();
  await expect(details.fieldValue('Road name')).toHaveText(roadName);
  await researchListPage.goto();

  //Filter Elements
  //await expect(researchListPage.researchListTitle).toBeVisible();
  await expect(researchListPage.researchNewButton).toBeVisible();
  await expect(researchListPage.researcSearchByLabel).toBeVisible();
  await expect(researchListPage.researchSearchRoadInput).toBeVisible();
  await expect(researchListPage.researchSearchBySelect).toBeVisible();
  await expect(researchListPage.researchSearchPidInput).toBeVisible();
  await expect(researchListPage.researchSearchRegionsMultiSelect).toBeVisible();
  await expect(researchListPage.researchSearchDateSelect).toBeVisible();
  await expect(researchListPage.researchSearchDateToInput).toBeVisible();
  await expect(researchListPage.researchSearchDateFromInput).toBeVisible();
  await expect(researchListPage.researchSearchRegionsMultiSelect).toBeVisible();
  await expect(researchListPage.researchSearchUserSelect).toBeVisible();
  await expect(researchListPage.researchSearchUserInput).toBeVisible();
  await expect(researchListPage.researchSearchButton).toBeVisible();
  await expect(researchListPage.researchSearchResetButton).toBeVisible();

  //Research Files Table Columns
  await expect(researchListPage.researchTable).toBeVisible();
  await expect(researchListPage.researchTableFileNbrHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderByFileNbr).toBeVisible();
  await expect(researchListPage.researchTableFileNameHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderByName).toBeVisible();
  await expect(researchListPage.researchTableMotiRegionHeader).toBeVisible();
  await expect(researchListPage.researchTableCreatedByHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderByCreatedBy).toBeVisible();
  await expect(researchListPage.researchTableOrderCreatedDate).toBeVisible();
  await expect(researchListPage.researchTableLastUpdatedByHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderLastUpdated).toBeVisible();
  await expect(researchListPage.researchTableLastUpdatedDateHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderUpdatedDate).toBeVisible();
  await expect(researchListPage.researchTableStatusHeader).toBeVisible();
  await expect(researchListPage.researchTableOrderStatus).toBeVisible();

  //Research File Table Content elements
  await expect(researchListPage.researchTableContent).toBeVisible();

  //Research File Pagination elements
  await expect(researchListPage.researchTableEntriesSpan).toBeVisible();
  await expect(researchListPage.researchTableNextPageButton).toBeVisible();
  await expect(researchListPage.researchTable1stPageButton).toBeVisible();

  const rows = researchListPage.researchTable.locator('.tbody .tr-wrapper');
  for (const size of [5, 10, 20, 50, 100]) {
    await researchListPage.researchTableEntriesSpan.click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(rows).toHaveCount(size);
  }

  const sortColumns = [
    [researchListPage.researchTableOrderByFileNbr, 0],
    [researchListPage.researchTableOrderByName, 1],
    [researchListPage.researchTableOrderByCreatedBy, 3],
    [researchListPage.researchTableOrderCreatedDate, 4],
    [researchListPage.researchTableOrderLastUpdated, 5],
    [researchListPage.researchTableOrderUpdatedDate, 6],
    [researchListPage.researchTableOrderStatus, 7],
  ] as const;
  for (const [sort, index] of sortColumns) {
    const cell = rows.first().getByRole('cell').nth(index);
    const firstColumnValues: string[] = [];
    for (let direction = 0; direction < 2; direction++) {
      const [response] = await Promise.all([
        page.waitForResponse(
          (res) => new URL(res.url()).pathname.endsWith('/researchFiles/search') && res.ok()
        ),
        sort.click(),
      ]);
      const results: { items: { fileNumber: string }[] } = await response.json();
      await expect(rows.first().getByRole('link')).toHaveText(results.items[0].fileNumber);
      firstColumnValues.push(await cell.innerText());
    }
    expect(firstColumnValues[0]).not.toBe(firstColumnValues[1]);
  }

  await researchListPage.researchSearchResetButton.click();
  await researchListPage.researchTableEntriesSpan.click();
  await page.getByTitle('menu-item-5', { exact: true }).click();
  await expect(rows).toHaveCount(5);
  const firstFile = rows.first().getByRole('cell').first();
  await expect(firstFile).toHaveText(/\S/);
  const firstFileNumber = await firstFile.innerText();
  await researchListPage.researchTableNextPageButton.click();
  await expect(firstFile).not.toHaveText(firstFileNumber);
  await researchListPage.researchTable1stPageButton.click();
  await expect(firstFile).toHaveText(firstFileNumber);

  await researchListPage.researchSearchUserSelect.selectOption('appCreateUserid');
  await researchListPage.researchSearchUserInput.locator('input').fill(researchUserId);
  await researchListPage.researchSearchUserInput
    .locator('li')
    .filter({ hasText: researchUserId })
    .click();
  await researchListPage.researchByStatusSelect.selectOption({ label: 'Active' });
  await researchListPage.researchSearchRoadInput.fill(roadName);
  await researchListPage.searchByName(name);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(name);
  await researchListPage.researchByStatusSelect.selectOption({ label: 'Archived' });
  await researchListPage.researchSearchRoadInput.fill('Happy');
  await researchListPage.researchSearchButton.click();
  await expect(
    researchListPage.researchTable.getByText('No matching Research Files found')
  ).toBeVisible();
});
