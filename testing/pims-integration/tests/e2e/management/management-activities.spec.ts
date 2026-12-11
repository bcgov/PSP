import { randomUUID } from 'node:crypto';
import { expect, test } from '../../../fixtures/management.fixtures';
import {
  investigation,
  landlordImprovements,
  utilityBills,
} from '../../../data/management/management-activities.data';
import { ManagementActivitiesPage } from '../../../pages/management/management-activities.page';
import { ManagementListPage } from '../../../pages/management/management-list.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

test('adds Management file activities and edits activity details, contacts and invoices', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: details,
}) => {
  test.setTimeout(240_000);
  const name = `Automated Management File - Activities ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.filePurposeInput.selectOption({ label: 'Rail trails' });
  await create.saveNewFile();
  await expect(details.fileDetailsTab).toBeVisible();

  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([
    { type: 'PID', value: '002-256-525' },
    { type: 'PIN', value: '90172682' },
    { type: 'Address', value: '949 pattullo' },
  ]);
  await properties.save();
  await expect(page.getByTestId(/^menu-item-property-\d+$/)).toContainText([
    '002-256-525',
    '90172682',
    '002-406-349',
  ]);

  const activities = new ManagementActivitiesPage(page);
  const parcels = ['002-256-525', '90172682', '002-406-349'];
  for (const data of [investigation, landlordImprovements]) {
    await activities.add();
    await activities.expectCreateForm(parcels.length);
    for (const parcel of parcels) {
      await activities.selectProperty(parcel);
    }
    await activities.fillDetails(data);
    await activities.fillContacts(data);
    await activities.fillInvoices(data.invoices);
    await activities.save(data.externalContacts.length);
    await activities.expectDetails(data);
    await activities.close();
    await expect(activities.row(data)).toContainText(data.status);
  }

  await activities.row(landlordImprovements).getByTitle('property-activity view details').click();
  await activities.edit.click();
  for (const parcel of parcels.slice(1)) {
    await activities.selectProperty(parcel, false);
  }
  await activities.fillDetails(utilityBills);
  await activities.fillContacts(utilityBills);
  await activities.fillInvoices(utilityBills.invoices);
  await activities.save(utilityBills.externalContacts.length);
  await activities.expectDetails(utilityBills);
  await activities.close();
  await expect(activities.row(utilityBills)).toContainText(utilityBills.status);
  await expect(activities.row(landlordImprovements)).toHaveCount(0);

  const list = new ManagementListPage(page, 'files');
  await list.goto();
  await list.searchByFile(name);
  await expect(list.rows.getByRole('cell', { name, exact: true })).toBeVisible();
});
