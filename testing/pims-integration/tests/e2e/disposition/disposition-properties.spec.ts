import { expect, test } from '@playwright/test';
import {
  dispositionRecord,
  dispositionTeam,
  requireDispositionParcel,
} from '../../../fixtures/disposition.data';
import { dispositionSales } from '../../../fixtures/disposition-sale.data';
import { DispositionPage } from '../../../pages/disposition/disposition.page';
import { DispositionPropertiesPage } from '../../../pages/disposition/disposition-properties.page';
import { DispositionSalesPage } from '../../../pages/disposition/disposition-sales.page';

test('adds and replaces Disposition File property links', async ({ page }) => {
  test.setTimeout(180_000);
  const data = dispositionRecord(5);
  const file = new DispositionPage(page);
  await file.create(data);
  const props = new DispositionPropertiesPage(page);
  await props.edit();
  await props.add('Plan #', { planNumber: 'NWP56954' }, 1);
  await props.add('Historical File #', { historical: '123-456999' }, 0, 'pims');
  await props.add('POI Name', { name: 'Prince George' });
  await props.save();

  for (const [index, value] of ['005-565-405', '015-069-940', '52.308056, -131.339444'].entries()) {
    await expect(page.getByTestId(`menu-item-property-${index}`)).toContainText(value);
  }
  await props.edit();
  await props.add('Lat/Long', {
    'coordinates.latitude.degrees': '49',
    'coordinates.latitude.minutes': '15',
    'coordinates.latitude.seconds': '51.6',
    'coordinates.latitude.direction': 'N',
    'coordinates.longitude.degrees': '123',
    'coordinates.longitude.minutes': '10',
    'coordinates.longitude.seconds': '22.4',
    'coordinates.longitude.direction': 'W',
  });
  await expect(props.propertiesInFile).toHaveCount(4);
  await props.propertiesInFile.last().click();
  await expect(props.propertiesInFile).toHaveCount(3);
  await props.save();
  await page.getByTestId('menu-item-property-0').click();
  await expect(page.getByTestId('menu-item-property-0')).toContainText('005-565-405');
  const editablePid = requireDispositionParcel('PIMS_DISPOSITION_TEST_EDIT_PID');
  await props.edit();
  await props.add('PID', { pid: editablePid });
  await props.save();
  const ownedParcel = page.getByTestId('menu-item-property-3');
  await expect(ownedParcel).toContainText(editablePid);
  await ownedParcel.click();
  await props.editParcelDetails();
  await file.expectListed(data);
});

test('completes a Disposition File and verifies its test-owned parcel is disposed', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const pid = requireDispositionParcel('PIMS_DISPOSITION_TEST_OWNED_PID');
  const data = dispositionRecord(13);
  const file = new DispositionPage(page);
  const props = new DispositionPropertiesPage(page);
  await file.create(data);
  await props.edit();
  await props.add('PID', { pid });
  await props.save();
  await expect(page.getByTestId('menu-item-property-0')).toContainText(pid);
  await new DispositionSalesPage(page).populate(dispositionSales[13]);
  await file.edit();
  await file.fillDetails(data);
  await file.fillTeam(dispositionTeam.slice(7));
  await file.save.click();
  const complete = file.dialog.filter({
    hasText: 'You are completing this Disposition File with owned PIMS inventory properties.',
  });
  await expect(complete).toContainText(
    'All properties will be removed from the PIMS inventory (any Other Interests will remain).'
  );
  await complete.getByTestId('ok-modal-button').click();
  await expect(page.getByText('COMPLETE', { exact: true })).toBeVisible();

  await page.goto('/properties/list');
  await page.getByPlaceholder('Select ownership status').click();
  await page.getByText('Disposed', { exact: true }).click();
  await page.locator('#input-searchBy').selectOption({ label: 'PID' });
  await page.getByPlaceholder('Enter a PID').fill(pid);
  await page.locator('#search-button').click();
  const rows = page.getByTestId('propertiesTable').locator('.tbody').getByRole('row');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(pid);
  await expect(rows.first()).toContainText('Disposed');
});
