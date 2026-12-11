import { dispositionSales } from '../../../data/disposition/disposition-sale.data';
import { expect, test } from '../../../fixtures/disposition.fixtures';

test.describe('Disposition offer and sale updates', () => {
  test.use({ dispositionWorkbookRow: 8 });
  test.describe.configure({ timeout: 240_000 });

  test('creates and edits Disposition appraisal, offers and sales', async ({
    dispositionFile,
    dispositionPage: file,
    dispositionSalesPage: sales,
  }) => {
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

    const editOffer = sales.editOfferButton(0);
    await editOffer.click();
    await sales.fillOffer(update.offers[0]);
    await sales.discard(sales.addOffer);
    await sales.expectOffer(original.offers[0]);
    await editOffer.click();
    await sales.fillOffer(update.offers[0]);
    await sales.save(sales.addOffer);
    await sales.expectOffer(update.offers[0]);

    await sales.deleteOfferButton(0).click();
    await expect(file.dialog).toContainText('Delete Offer');
    await sales.confirmDeleteOfferButton.click();
    await expect(sales.offerName(update.offers[0].name)).toHaveCount(0);

    await sales.editSale.click();
    await sales.fillSale(update, true);
    await sales.discard(sales.editSale);
    await sales.expectSale(original);
    await sales.editSale.click();
    await sales.fillSale(update, true);
    await sales.save(sales.editSale);
    await sales.expectSale(update);
    await file.expectListed(dispositionFile);
  });
});

test.describe('Completion with disposition status other than Sold', () => {
  test.use({ dispositionWorkbookRow: 14 });
  test.describe.configure({ timeout: 180_000 });

  test('refuses to complete a Disposition File when disposition status is not Sold', async ({
    dispositionFile: data,
    dispositionPage: file,
    dispositionSalesPage: sales,
  }) => {
    await sales.populate(dispositionSales[14]);
    await file.edit();
    await file.fillDetails(data);
    await file.save.click();
    await expect(file.dialogMessage).toHaveText(
      'File Disposition Status has not been set to SOLD, so the related file properties cannot be Disposed. To proceed, set file disposition status to SOLD, or cancel the Disposition file.'
    );
  });
});

test.describe('Completion with non-core property', () => {
  test.use({ dispositionWorkbookRow: 15 });
  test.describe.configure({ timeout: 180_000 });

  test('refuses to complete a Disposition File with a non-core parcel', async ({
    dispositionFile: data,
    dispositionPage: file,
    dispositionPropertiesPage: properties,
    dispositionSalesPage: sales,
  }) => {
    await properties.edit();
    await properties.add('PID', { pid: data.parcel! });
    await properties.save();
    await expect(properties.propertiesInFile).toHaveCount(1);
    await sales.populate(dispositionSales[15]);
    await file.edit();
    await file.fillDetails(data);
    await file.save.click();
    await expect(file.dialogMessage).toHaveText(
      'You have one or more properties attached to this Disposition file that is NOT in the "Core Inventory" (i.e. owned by BCTFA and/or HMK). To complete this file you must either, remove these non "Non-Core Inventory" properties, OR make sure the property is added to the PIMS inventory first.'
    );
  });
});
