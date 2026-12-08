import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';
import { MapViewPage } from '../../../pages/map-view.page';
import { PropertyDetailsPage } from '../../../pages/properties/property-details.page';

test('adds ordered Acquisition parcels, rejects duplicates and updates the first parcel', async ({
  page,
}) => {
  test.setTimeout(180_000);
  // AcquisitionFiles 3/4, SearchProperties 15/16 and Properties 4.
  const pid = process.env.PIMS_ACQUISITION_PROPERTY_TEST_PID;
  if (
    !pid ||
    !/^\d{3}-\d{3}-\d{3}$/.test(pid) ||
    ['010-764-135', '015-069-940', '007-095-333', '026-594-358'].includes(pid)
  ) {
    throw new Error(
      'PIMS_ACQUISITION_PROPERTY_TEST_PID must identify a test-owned editable substitute for workbook PID 010-764-135.'
    );
  }
  const name = `Automated Acquisition File - Properties ${randomUUID().slice(0, 8)}`;
  const create = new AcquisitionCreatePage(page);
  await create.goto();
  await create.setFileNameInput(name);
  await create.regionSelect.selectOption({ label: 'South Coast Region' });
  await create.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  const url = page.url();
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([
    { type: 'PID', value: pid },
    { type: 'PIN', value: '1821391' },
    { type: 'Address', value: '1818 Corn' },
  ]);
  const map = new MapViewPage(page);
  const panel = map.searchPropertiesPanel;
  await panel.locator('#input-searchBy').selectOption({ label: 'PID' });
  await panel.locator('#input-pid').fill(pid);
  await panel.locator('#search-button').click();
  const result = panel.getByTestId('pmbc-search-results-section').getByTestId('search-property-0');
  await result.hover();
  await result.getByRole('button', { name: 'More options', exact: true }).click();
  await result.getByRole('button', { name: 'Add to Open File', exact: true }).press('Enter');
  await expect(page.getByText('Skipped 1 duplicate property(s).', { exact: true })).toBeVisible();
  await expect(properties.propertiesInFile).toHaveCount(3);
  await properties.save();
  const original = [pid, '015-069-940', '007-095-333'];
  for (const [index, identifier] of original.entries()) {
    await expect(page.getByTestId(`menu-item-property-${index}`)).toContainText(identifier);
  }
  await page.getByRole('tab', { name: 'Improvements', exact: true }).click();
  const summaries = page.getByTestId(/property-improvements/);
  await expect(summaries).toHaveCount(3);
  for (const identifier of original) {
    await expect(summaries.filter({ hasText: identifier })).toBeVisible();
  }
  await page.getByRole('tabpanel').getByText('Improvements', { exact: true }).click();
  await expect(
    page.getByText('Click on a property to edit that property improvements in a new tab', {
      exact: true,
    })
  ).toBeVisible();

  await page.goto(url);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: '026-594-358' }]);
  await properties.save();
  await expect(page.getByTestId('menu-item-property-3')).toContainText('026-594-358');
  await properties.edit();
  await properties.propertiesInFile.last().click();
  await properties.save();
  await expect(page.getByTestId('menu-item-property-3')).toHaveCount(0);
  await page.getByTestId('menu-item-property-0').click();
  await page.getByRole('tab', { name: 'Property Details', exact: true }).click();
  const edit = page.getByTitle('Edit property details', { exact: true });
  await edit.click();
  const details = new PropertyDetailsPage(page);
  const address = details.section('Property Address');
  const input = (field: string) => page.locator(`[id="input-${field}"]`);
  const remove = address.getByTestId('remove-button');
  for (let remaining = await remove.count(); remaining > 0; remaining--) {
    await remove.last().click();
  }
  for (const [index, value] of ['1239 Automated St.', 'Office 4566', 'Buzzer 199'].entries()) {
    if (index > 0) {
      await address.getByRole('button', { name: '+ Add an address line', exact: true }).click();
    }
    await input(`address.streetAddress${index + 1}`).fill(value);
  }
  await input('address.municipality').fill('Victoria');
  await input('address.postal').fill('V8P 1A1');
  await input('municipalZoning').fill('Automated Acquisition zone');
  for (const [field, values] of [
    ['anomalies', ['E&F clause']],
    ['tenures', ['Highway/Road']],
    ['tenureCleanups', ['Form 12', 'Needs Survey']],
    ['roadTypes', ['Arterial', 'Bylaw']],
  ] as const) {
    const control = page.locator(`#multiselect-${field}`);
    const chips = control.locator('.chip');
    for (let remaining = await chips.count(); remaining > 0; remaining--) {
      await chips.first().getByRole('img').click();
    }
    for (const value of values) {
      await control.locator('input').fill(value);
      await control.getByText(value, { exact: true }).click();
    }
  }
  await input('pphStatusTypeCode').selectOption({ label: 'Provincial Public Highway (PPH)' });
  await page.locator('[name="area-sq-meters"]').fill('89.87');
  await input('true').check();
  await page.locator('[name="volume-cubic-meters"]').fill('125.7801');
  await input('volumetricParcelTypeCode').selectOption({ label: 'Sub-surface' });
  await input('surplusDeclarationType').selectOption({ label: 'Expired' });
  const surplus = page.locator('#datepicker-surplusDeclarationDate');
  await surplus.fill('Dec 12, 2025');
  await surplus.press('Tab');
  await input('suplusDelarationComment').fill('Testing Property Details Surplus Declaration');
  await page.getByTestId('save-button').click();
  await expect(edit).toBeVisible();
  await expect(details.field('Municipal zoning')).toHaveText('Automated Acquisition zone');
  await expect(details.field('Surplus declaration type')).toHaveText('Expired');
});
