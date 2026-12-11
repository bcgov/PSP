import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { propertyActivities } from '../../../data/properties/property-activities.data';
import { propertyActivityDocuments } from '../../../data/properties/property-documents.data';
import { PropertyDocumentsPage } from '../../../pages/documents/property-documents.page';
import { PropertyManagementPage } from '../../../pages/properties/property-management.page';

function testManagementPid() {
  const pid = process.env.PIMS_PROPERTY_MANAGEMENT_TEST_PID;
  if (!pid || pid === '013-688-332' || !/^\d{3}-\d{3}-\d{3}$/.test(pid)) {
    throw new Error(
      'PIMS_PROPERTY_MANAGEMENT_TEST_PID must identify an isolated Property Management fixture.'
    );
  }
  return pid;
}

test('creates, updates and cleans up Property Management summary, contact and activities', async ({
  page,
}) => {
  test.setTimeout(300_000);
  const property = new PropertyManagementPage(page);
  await property.open(testManagementPid());
  const suffix = randomUUID().slice(0, 8);
  const first = {
    ...propertyActivities[0],
    description: `${propertyActivities[0].description} ${suffix}`,
  };
  await property.add.click();
  await property.expectActivityForm();
  await property.fill(first, first.description);
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  const cancel = property.dialog.filter({ hasText: 'Do you want to proceed?' });
  await expect(cancel).toContainText(
    'If you choose to cancel now, your changes will not be saved.'
  );
  await cancel.getByTestId('ok-modal-button').click();
  await expect(property.add).toBeVisible();

  const ids: string[] = [];
  for (const activity of propertyActivities.slice(0, 2)) {
    const description = `${activity.description} ${suffix}`;
    await property.add.click();
    await property.fill(activity, description);
    const id = await property.saveActivity('POST');
    ids.push(id);
    await property.expectActivity(activity, description);
    await property.closeActivity();
    await property.expectActivityRow(activity, id);
  }

  const updateSummary = async (
    utilities: string,
    taxes: string,
    description: string,
    purpose?: string
  ) => {
    await page.getByTitle('Edit property management information', { exact: true }).click();
    const purposes = page.locator('#multiselect-managementPurposes');
    const chips = purposes.locator('.chip');
    for (let count = await chips.count(); count > 0; count--) {
      await chips.first().getByRole('img').click();
    }
    if (purpose) {
      await purposes.locator('input').fill(purpose);
      await purposes.getByText(purpose, { exact: true }).click();
    }
    await page.locator('#input-isUtilitiesPayable').selectOption({ label: utilities });
    await page.locator('#input-isTaxesPayable').selectOption({ label: taxes });
    await page.locator('#input-additionalDetails').fill(description);
    await property.save.click();
    await expect(property.field('Utilities payable')).toHaveText(utilities);
    await expect(property.field('Taxes payable')).toHaveText(taxes);
    await expect(property.field('Additional details')).toHaveText(description);
    if (purpose) {
      await expect(
        property.field('Property purpose').getByText(purpose, { exact: true })
      ).toBeVisible();
    }
  };
  await updateSummary('No', 'Yes', 'Automated test - Update Summary section', 'BC Ferries');

  // Selenium updates the last existing contact. Seed that workbook contact on the isolated parcel.
  const contact = 'Deborah Luison';
  const note = `Automated Property Contact Test 3 ${suffix}`;
  const changedNote = `Update existing property contact ${suffix}`;
  const contactRow = property.contacts
    .getByRole('row')
    .filter({ has: page.getByRole('link', { name: contact, exact: true }) });
  await page.getByRole('button', { name: 'Add a Contact', exact: true }).click();
  await property.selectContact(page.getByTitle('Select Contact', { exact: true }), contact);
  await page.locator('#input-purposeDescription').fill(note);
  await property.save.click();
  await expect(contactRow.getByRole('cell').nth(2)).toHaveText(note);
  await contactRow.getByRole('button').first().click();
  await page.locator('#input-purposeDescription').fill(changedNote);
  await property.save.click();
  await expect(contactRow.getByRole('cell').nth(1)).toHaveText('Not applicable');
  await expect(contactRow.getByRole('cell').nth(2)).toHaveText(changedNote);

  const updated = propertyActivities[2];
  await property
    .activityRow(propertyActivities[1], ids[1])
    .getByTitle('property-activity view details')
    .click();
  await property.editActivity.click();
  const description = `${updated.description} ${suffix}`;
  await property.fill(updated, description);
  await property.saveActivity('PUT');
  await property.expectActivity(updated, description);
  await property.closeActivity();
  await property.expectActivityRow(updated, ids[1]);

  await updateSummary('Unknown', 'Unknown', '');
  await contactRow.getByTitle('Delete contact', { exact: true }).click();
  await expect(property.dialog).toContainText(
    'This contact will be removed from the Property contacts. Do you wish to proceed?'
  );
  await property.dialog.getByTestId('ok-modal-button').click();
  await expect(contactRow).toHaveCount(0);
  for (const id of ids) {
    await property.deleteActivity(id);
  }
  await property.expectInitial();
});

test('uploads and verifies ten documents on a test-owned Property Management activity', async ({
  page,
}) => {
  test.setTimeout(300_000);
  const property = new PropertyManagementPage(page);
  // SearchProperties row 23. The existing parcel is referenced by a uniquely named activity.
  await property.open('013-688-332');
  const activity = propertyActivities[3];
  const description = `${activity.description} ${randomUUID().slice(0, 8)}`;
  await property.add.click();
  await property.expectActivityForm();
  await property.fill(activity, description);
  const id = await property.saveActivity('POST');
  await property.expectActivity(activity, description);
  await property.closeActivity();
  await property.expectActivityRow(activity, id);
  await property.activityRow(activity, id).getByTitle('property-activity view details').click();
  const documents = new PropertyDocumentsPage(page);
  await documents.expectListControls();
  await documents.uploadAndVerify(propertyActivityDocuments);
  await property.closeActivity();
  await property.deleteActivity(id);
  await property.expectInitial();
});
