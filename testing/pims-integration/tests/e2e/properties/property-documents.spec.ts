import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  originalPropertyDocuments,
  relatedPropertyDocuments,
} from '../../../data/properties/property-documents.data';
import {
  PropertyDetailsPage,
  propertyDetailsRow,
} from '../../../pages/properties/property-details.page';
import { PropertyDocumentsPage } from '../../../pages/documents/property-documents.page';
import { ManagementCreatePage } from '../../../pages/management/management-create.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

test('uploads and edits Property documents and verifies saved property information', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const property = new PropertyDetailsPage(page);
  await property.openFromList(propertyDetailsRow.pid);
  await property.review();
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new PropertyDocumentsPage(page);
  await documents.expectPropertyLists();
  const names = await documents.uploadAndVerify(originalPropertyDocuments);
  await documents.editAndRemove(
    names[0],
    originalPropertyDocuments[0],
    relatedPropertyDocuments[0]
  );
  await property.expectSaved();
});

test('shows uploaded Property documents on the linked Management File', async ({ page }) => {
  test.setTimeout(240_000);
  // SearchProperties row 37. The Management File is the row 5 Oil/Gas variant.
  const pid = '002-256-525';
  await new PropertyDetailsPage(page).openFromList(pid);
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new PropertyDocumentsPage(page);
  await documents.expectPropertyLists();
  const names = await documents.uploadAndVerify(relatedPropertyDocuments);
  const create = new ManagementCreatePage(page);
  await create.goto();
  await create.setFileNameInput(
    `Automated Management File - Create Management from Pin ${randomUUID().slice(0, 8)}`
  );
  await create.filePurposeInput.selectOption({ label: 'Oil/Gas' });
  await create.saveNewFile();
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: pid }]);
  await properties.save();
  const parcel = page.getByTestId('menu-item-property-0');
  await expect(parcel).toContainText(pid);
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  await documents.expectRelatedList('file');
  const related = page.getByTestId('adhoc-properties-documents-list');
  await related.getByTestId('input-page-size').click();
  await page.getByTitle('menu-item-20', { exact: true }).click();
  for (const name of names) {
    await expect(related.getByText(name, { exact: true })).toBeVisible();
  }
  await parcel.click();
  await page.getByRole('tab', { name: 'Management', exact: true }).click();
  await expect(page.getByTestId('active-lease-information')).toHaveText('No');
  await expect(page.getByTestId('PropertyContactsTable')).toBeVisible();
  await expect(page.getByTestId('adhoc-activity-list')).toBeVisible();
});
