import { expect, test } from '@playwright/test';
import { dispositionRecord } from '../../../fixtures/disposition.data';
import { dispositionSales } from '../../../fixtures/disposition-sale.data';
import { DispositionPage } from '../../../pages/disposition/disposition.page';
import { DispositionSalesPage } from '../../../pages/disposition/disposition-sales.page';
import { DispositionPropertiesPage } from '../../../pages/disposition/disposition-properties.page';

test('creates and edits Disposition appraisal, offers and sales', async ({ page }) => {
  test.setTimeout(240_000);
  const data = dispositionRecord(8);
  const file = new DispositionPage(page);
  const sales = new DispositionSalesPage(page);
  await file.create(data);
  const original = dispositionSales[8];
  const update = dispositionSales[9];
  await sales.populate(original);

  await sales.appraisal.click();
  await sales.fillAppraisal(update);
  await sales.discard(sales.appraisal);
  await sales.expectAppraisal(original);
  await sales.appraisal.click();
  await sales.fillAppraisal(update);
  await sales.save(sales.appraisal);
  await sales.expectAppraisal(update);

  const editOffer = page.getByTestId('Offer[0].edit-btn');
  await editOffer.click();
  await sales.fillOffer(update.offers[0]);
  await sales.discard(sales.addOffer);
  await sales.expectOffer(original.offers[0]);
  await editOffer.click();
  await sales.fillOffer(update.offers[0]);
  await sales.save(sales.addOffer);
  await sales.expectOffer(update.offers[0]);

  await page.getByTestId('Offer[0].delete-btn').click();
  await expect(file.dialog).toContainText('Delete Offer');
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(page.getByText(update.offers[0].name, { exact: true })).toHaveCount(0);

  await sales.editSale.click();
  await sales.fillSale(update, true);
  await sales.discard(sales.editSale);
  await sales.expectSale(original);
  await sales.editSale.click();
  await sales.fillSale(update, true);
  await sales.save(sales.editSale);
  await sales.expectSale(update);
  await file.expectListed(data);
});

test('refuses to complete a Disposition File when disposition status is not Sold', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const data = dispositionRecord(14);
  const file = new DispositionPage(page);
  await file.create(data);
  await new DispositionSalesPage(page).populate(dispositionSales[14]);
  await file.edit();
  await file.fillDetails(data);
  await file.save.click();
  await expect(file.dialog.locator('.modal-body')).toHaveText(
    'File Disposition Status has not been set to SOLD, so the related file properties cannot be Disposed. To proceed, set file disposition status to SOLD, or cancel the Disposition file.'
  );
});

test('refuses to complete a Disposition File with a non-core parcel', async ({ page }) => {
  test.setTimeout(180_000);
  const data = dispositionRecord(15);
  const file = new DispositionPage(page);
  await file.create(data);
  const properties = new DispositionPropertiesPage(page);
  await properties.edit();
  await properties.add('PID', { pid: data.parcel! });
  await properties.save();
  await expect(properties.propertiesInFile).toHaveCount(1);
  await new DispositionSalesPage(page).populate(dispositionSales[15]);
  await file.edit();
  await file.fillDetails(data);
  await file.save.click();
  await expect(file.dialog.locator('.modal-body')).toHaveText(
    'You have one or more properties attached to this Disposition file that is NOT in the "Core Inventory" (i.e. owned by BCTFA and/or HMK). To complete this file you must either, remove these non "Non-Core Inventory" properties, OR make sure the property is added to the PIMS inventory first.'
  );
});
