import { randomUUID } from 'node:crypto';
import { test, expect } from '../../../fixtures/management.fixtures';
import {
  managementDocuments,
  updatedManagementDocument,
} from '../../../data/management/management-documents.data';
import { utilityBills } from '../../../data/management/management-activities.data';
import { ManagementActivitiesPage } from '../../../pages/management/management-activities.page';
import { ManagementDocumentsPage } from '../../../pages/management/management-documents.page';
import { ManagementListPage } from '../../../pages/management/management-list.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

async function uploadAndVerify(documents: ManagementDocumentsPage, filenames: string[]) {
  await documents.expectListControls();
  await documents.uploadAll(filenames, managementDocuments);
  for (const [index, data] of managementDocuments.entries()) {
    await documents.open(filenames[index]);
    await documents.edit();
    await documents.fillMetadata(data);
    await documents.save();
    await documents.open(filenames[index]);
    await documents.expectDetails(data);
    await documents.close();
  }
}

test('uploads, edits, sorts, filters and removes Management File documents', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: summary,
}) => {
  test.setTimeout(240_000);
  const id = randomUUID().slice(0, 8);
  const name = `Automated Management File - Digital Documents ${id}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.filePurposeInput.selectOption({ label: 'Utilities' });
  await create.saveNewFile();
  await expect(summary.fileDetailsTab).toBeVisible();
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: '027-928-837' }]);
  await properties.save();
  await expect(page.getByTestId('menu-item-property-0')).toContainText('027-928-837');

  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new ManagementDocumentsPage(page);
  await documents.expectRelatedList('file');
  const filenames = managementDocuments.map((_, i) => `PSP-management-${id}-${i + 1}.txt`);
  await uploadAndVerify(documents, filenames);
  await documents.cancelStagedUpload();

  const target = filenames[0];
  await documents.open(target);
  await documents.edit();
  await documents.dialog.locator('#input-fileName').fill('MOTT plan on Victoria.txt');
  await documents.dialog
    .locator('#input-documentTypeId')
    .selectOption({ label: updatedManagementDocument.type });
  await documents.dialog.getByRole('button', { name: 'No', exact: true }).click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Do you want to proceed?' })
    .getByTestId('ok-modal-button')
    .click();
  await documents.expectDetails(managementDocuments[0]);

  await documents.edit();
  await documents.dialog
    .locator('#input-documentTypeId')
    .selectOption({ label: updatedManagementDocument.type });
  await documents.dialog
    .locator('#input-documentStatusCode')
    .selectOption({ label: updatedManagementDocument.status });
  await documents.fillMetadata(updatedManagementDocument);
  await documents.save();
  await documents.open(target);
  await documents.expectDetails(updatedManagementDocument);
  await documents.close();

  for (const size of [5, 10, 20]) {
    await documents.pageSize.click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(documents.pageSize).toHaveValue(String(size));
    await expect(documents.rows).toHaveCount(filenames.length);
  }
  for (const [column, index] of [
    ['documentType', 0],
    ['fileName', 1],
    ['statusTypeCode', 3],
  ] as const) {
    const sort = documents.table.getByTestId(`sort-column-${column}`);
    const cell = documents.rows.first().getByRole('cell').nth(index);
    await sort.click();
    const first = await cell.innerText();
    await sort.click();
    await expect(cell).not.toHaveText(first);
  }
  await documents.list.documentTypesDropDownList.selectOption({
    label: updatedManagementDocument.type,
  });
  await documents.list.documentSearchButton.click();
  await expect(documents.rows).toHaveCount(1);
  await expect(documents.row(target)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentFileNameInput.fill(target);
  await documents.list.documentSearchButton.click();
  await expect(documents.rows).toHaveCount(1);
  await expect(documents.row(target)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentStatusesDropDownList.selectOption({
    label: updatedManagementDocument.status,
  });
  await documents.list.documentSearchButton.click();
  await expect(documents.rows).toHaveCount(1);
  await expect(documents.row(target)).toBeVisible();

  await documents
    .row(target)
    .getByTestId(/^document-delete-button-/)
    .click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Delete a document' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(documents.row(target)).toHaveCount(0);
  const list = new ManagementListPage(page, 'files');
  await list.goto();
  await list.searchByFile(name);
  await expect(list.rows.getByRole('cell', { name, exact: true })).toBeVisible();
});

test('uploads documents and persists metadata on a Management Activity', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: summary,
}) => {
  test.setTimeout(240_000);
  const id = randomUUID().slice(0, 8);
  await create.goto();
  await create.setFileNameInput(`Automated Management File - Activity Documents ${id}`);
  await create.filePurposeInput.selectOption({ label: 'Encampments' });
  await create.saveNewFile();
  await expect(summary.fileDetailsTab).toBeVisible();
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: '024-823-929' }]);
  await properties.save();
  await expect(page.getByTestId('menu-item-property-0')).toContainText('024-823-929');

  const activities = new ManagementActivitiesPage(page);
  await activities.add();
  await activities.selectProperty('024-823-929');
  await activities.fillDetails(utilityBills);
  await activities.fillContacts(utilityBills);
  await activities.fillInvoices(utilityBills.invoices);
  await activities.save(utilityBills.externalContacts.length);
  await activities.expectDetails(utilityBills);

  const filenames = managementDocuments.map((_, i) => `PSP-activity-${id}-${i + 1}.txt`);
  const documents = new ManagementDocumentsPage(page);
  await documents.expectRelatedList('activity');
  await uploadAndVerify(documents, filenames);
  await activities.close();
  await activities.row(utilityBills).getByTitle('property-activity view details').click();
  for (const [index, data] of managementDocuments.entries()) {
    await documents.open(filenames[index]);
    await documents.expectDetails(data);
    await documents.close();
  }
});
