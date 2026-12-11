import { randomUUID } from 'node:crypto';
import { expect, test } from '../../../fixtures/management.fixtures';
import { ManagementListPage } from '../../../pages/management/management-list.page';
import {
  ManagementParcelSearch,
  ManagementPropertiesPage,
} from '../../../pages/management/management-properties.page';
import { NotesListPage } from '../../../pages/notes/notes-list.page';
import { investigation } from '../../../data/management/management-activities.data';
import { ManagementActivitiesPage } from '../../../pages/management/management-activities.page';

const parcels: readonly ManagementParcelSearch[] = [
  { type: 'PID', value: '002-256-525' },
  { type: 'PIN', value: '90172682' },
  { type: 'Address', value: '949 pattullo' },
];
const displayedParcels = ['002-256-525', '90172682', '002-406-349'];

test('links, disables and removes properties on a Management file', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: details,
}) => {
  test.setTimeout(150_000);
  const name = `Automated Management File - Properties ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.filePurposeInput.selectOption({ label: 'Rail trails' });
  await create.saveNewFile();
  await expect(details.fileDetailsTab).toBeVisible();

  const properties = new ManagementPropertiesPage(page);
  const links = page.getByTestId(/^menu-item-property-\d+$/);
  await properties.edit();
  await properties.addProperties(parcels);
  await properties.save();
  await expect(links).toContainText(displayedParcels);
  await expect(properties.activeProperties).toHaveCount(3);

  await properties.edit();
  await page.locator('[id="input-properties.0.isActive"]').selectOption({ label: 'Inactive' });
  await properties.save();
  await expect(properties.activeProperties).toHaveCount(2);
  await expect(properties.inactiveProperties).toHaveCount(1);
  const notes = new NotesListPage(page);
  await notes.navigateNotesTab();
  await expect(notes.noteListTable.getByText(/Management File property.*Disabled/i)).toBeVisible();

  const fileNumber = (await page.getByTestId('mgmt-fileId').innerText()).trim();
  const list = new ManagementListPage(page, 'files');
  await list.goto();
  await list.searchByFile(fileNumber);
  await list.openFile(fileNumber);
  await properties.edit();
  // The update row supplies a PID and leaves the PIN empty. The Selenium update only
  // searches when it has a PIN, so this row starts from the saved set and removes its last parcel.
  await properties.propertiesInFile.last().click();
  await expect(properties.propertiesInFile).toHaveCount(2);
  await properties.save();
  await expect(links).toHaveCount(2);
  await expect(links.filter({ hasText: displayedParcels[2] })).toHaveCount(0);
  await links.first().click();

  await list.goto();
  await list.searchByFile(fileNumber);
  await expect(list.rows.getByRole('cell', { name, exact: true })).toBeVisible();
});

test('prevents removal of a parcel linked to a Management activity', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: details,
}) => {
  test.setTimeout(150_000);
  const name = `Automated Management File - Linked Parcel ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.filePurposeInput.selectOption({ label: 'Rail trails' });
  await create.saveNewFile();
  await expect(details.fileDetailsTab).toBeVisible();

  const properties = new ManagementPropertiesPage(page);
  const filePath = new URL(page.url()).pathname;
  await properties.edit();
  await properties.addProperties(parcels);
  await properties.save();
  const parcel = displayedParcels[2];
  const description = 'Activity attached to the parcel being removed';
  const activities = new ManagementActivitiesPage(page);
  await activities.add();
  await activities.selectProperty(parcel);
  const linkedActivity = { ...investigation, description };
  await activities.fillDetails(linkedActivity);
  await activities.save();
  await expect(page.getByText(description, { exact: true })).toBeVisible();
  await activities.close();

  await properties.edit();
  await properties.propertiesInFile.last().click();
  await expect(properties.propertiesInFile).toHaveCount(2);
  await create.confirmButtonClick();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Confirm changes' })
    .getByRole('button', { name: 'Save', exact: true })
    .click();
  const message = 'This property cannot be deleted as it is part of an activity in this file';
  const dialog = page.getByRole('dialog').filter({ hasText: message });
  await expect(dialog.getByText(message, { exact: true })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(properties.propertiesInFile).toHaveCount(3);
  await page.goto(filePath);
  await expect(page.getByTestId(/^menu-item-property-\d+$/)).toContainText(displayedParcels);
  await page.getByRole('tab', { name: 'Activities', exact: true }).click();
  await expect(activities.row(linkedActivity)).toContainText(linkedActivity.status);
});
