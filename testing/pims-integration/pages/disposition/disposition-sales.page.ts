import { expect, Page, Locator } from '@playwright/test';
import { DispositionOffer, DispositionSale } from '../../data/disposition/disposition-sale.data';
import { DispositionPage, formatDispositionDate } from './disposition.page';

export function dispositionMoney(value: string) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(
    Number(value)
  );
}

const appraisalFields = [
  ['appraisedValueAmount', 'Appraisal value ($)'],
  ['bcaValueAmount', 'BC assessment value ($)'],
  ['listPriceAmount', 'List price ($)'],
] as const;
const saleFields = [
  ['finalSaleAmount', 'Final sale price, incl. GST ($)'],
  ['realtorCommissionAmount', 'Realtor commission ($)'],
  ['gstCollectedAmount', 'GST collected ($)'],
  ['netBookAmount', 'Net Book Value ($)'],
  ['totalCostAmount', 'Total cost of sales ($)'],
  ['sppAmount', 'SPP Amount ($)'],
  ['remediationAmount', 'Remediation cost ($)'],
] as const;

export class DispositionSalesPage {
  readonly tab = this.page.getByRole('tab', { name: 'Offers & Sale', exact: true });
  readonly appraisal = this.page.getByTitle('Edit Appraisal', { exact: true });
  readonly editSale = this.page.getByTitle('Edit Sale', { exact: true });
  readonly addOffer = this.page.getByRole('button', { name: 'Add Offer', exact: true });
  readonly confirmDeleteOfferButton: Locator;
  private readonly file: DispositionPage;

  constructor(private readonly page: Page) {
    this.file = new DispositionPage(page);
    this.confirmDeleteOfferButton = this.file.dialog.getByTestId('ok-modal-button');
  }

  editOfferButton(index: number) {
    return this.page.getByTestId(`Offer[${index}].edit-btn`);
  }

  deleteOfferButton(index: number) {
    return this.page.getByTestId(`Offer[${index}].delete-btn`);
  }

  offerName(name: string) {
    return this.page.getByText(name, { exact: true });
  }

  async save(returnTo: Locator) {
    await this.file.save.click();
    await expect(returnTo).toBeVisible();
  }

  async discard(returnTo: Locator) {
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(this.file.dialog).toContainText('Do you want to proceed?');
    await this.file.dialog.getByTestId('ok-modal-button').click();
    await expect(returnTo).toBeVisible();
  }

  async fillAppraisal(data: DispositionSale) {
    for (const [field] of appraisalFields) {
      const input = this.file.input(field);
      await expect(input).toBeVisible();
      await input.fill(data.values[field] ?? '');
    }
    await this.file.fillDate('appraisalDate', data.dates.appraisalDate);
    await this.page.locator('#datepicker-bcaRollYear').fill(data.values.bcaRollYear ?? '');
    await this.page.locator('#datepicker-bcaRollYear').press('Tab');
  }

  async expectAppraisal(data: DispositionSale) {
    for (const [field, label] of appraisalFields) {
      const value = data.values[field];
      if (value) {
        await expect(this.file.value(label)).toHaveText(dispositionMoney(value));
      }
    }
    await expect(this.file.value('Appraisal date')).toHaveText(
      formatDispositionDate(data.dates.appraisalDate)
    );
    if (data.values.bcaRollYear) {
      await expect(this.file.value('BC assessment roll year')).toHaveText(data.values.bcaRollYear);
    }
  }

  async fillOffer(offer: DispositionOffer) {
    await this.file.input('dispositionOfferStatusTypeCode').selectOption({ label: offer.status });
    await this.file.input('offerName').fill(offer.name);
    await this.file.fillDate('offerDate', offer.date);
    await this.file.fillDate('offerExpiryDate', offer.expiry);
    await this.file.input('offerAmount').fill(offer.price);
    await this.file.input('offerNote').fill(offer.note);
  }

  async expectOffer(offer: DispositionOffer) {
    const scope = this.page.locator('.form-section').filter({
      has: this.page.getByText(offer.name, { exact: true }),
    });
    await expect(scope.getByText(offer.status, { exact: true })).toBeVisible();
    await expect(scope.getByText(formatDispositionDate(offer.date), { exact: true })).toBeVisible();
    await expect(
      scope.getByText(formatDispositionDate(offer.expiry), { exact: true })
    ).toBeVisible();
    await expect(scope.getByText(dispositionMoney(offer.price), { exact: true })).toBeVisible();
    await expect(scope.getByText(offer.note, { exact: true })).toBeVisible();
  }

  async fillSale(data: DispositionSale, replacePurchasers = false) {
    if (replacePurchasers) {
      const remove = this.page.getByTitle('Remove Purchaser', { exact: true });
      for (let count = await remove.count(); count > 0; count--) {
        await remove.first().click();
        await this.file.dialog.getByTestId('ok-modal-button').click();
      }
    }
    for (const [index, purchaser] of data.purchasers.entries()) {
      await this.page.getByTestId('add-purchaser-button').click();
      const section = this.page.getByTestId(`purchaserRow[${index}]`);
      await this.file.selectContact(section, purchaser[0], purchaser[1]);
      if (purchaser[2]) {
        await this.file
          .input(`dispositionPurchasers.${index}.primaryContactId`)
          .selectOption({ label: purchaser[2] });
      }
    }
    for (const [label, field, contact] of [
      ['Purchaser agent', 'dispositionPurchaserAgent', data.agent],
      ['Purchaser solicitor', 'dispositionPurchaserSolicitor', data.solicitor],
    ] as const) {
      await this.file.selectContact(this.file.value(label), contact[0]!, contact[1]);
      if (contact[2]) {
        await this.file.input(`${field}.primaryContactId`).selectOption({ label: contact[2] });
      }
    }
    await this.file.fillDate('finalConditionRemovalDate', data.dates.finalConditionRemovalDate);
    await this.file.fillDate('saleCompletionDate', data.dates.saleCompletionDate);
    const year = this.page.locator('#datepicker-saleFiscalYear');
    await year.fill(data.values.saleFiscalYear);
    await year.press('Tab');
    await this.file.input('isGstRequired').selectOption({ label: data.values.isGstRequired });
    for (const [field] of saleFields) {
      const value = data.values[field];
      if (value) {
        await this.file.input(field).fill(value);
      }
    }
  }

  async expectSale(data: DispositionSale) {
    for (const [field, label] of [
      ...saleFields,
      ['netProceedsBeforeSppAmount', 'Net proceeds before SPP cost ($)'],
      ['netProceedsAfterSppAmount', 'Net proceeds after SPP cost ($)'],
    ] as const) {
      const amount = data.values[field];
      if (amount) {
        await expect(this.file.value(label)).toHaveText(dispositionMoney(amount));
      }
    }
    await expect(this.file.value('Fiscal year of sale')).toHaveText(data.values.saleFiscalYear);
    await expect(this.file.value('GST required')).toHaveText(data.values.isGstRequired);
    await expect(this.file.value('Last condition removal date')).toHaveText(
      formatDispositionDate(data.dates.finalConditionRemovalDate)
    );
    await expect(this.file.value('Sale completion date')).toHaveText(
      formatDispositionDate(data.dates.saleCompletionDate)
    );
    for (const purchaser of data.purchasers) {
      await expect(
        this.file.value('Purchaser name(s)').getByText(purchaser[0], { exact: true })
      ).toBeVisible();
    }
    await expect(this.file.value('Purchaser agent')).toContainText(data.agent[0]!);
    await expect(this.file.value('Purchaser solicitor')).toContainText(data.solicitor[0]!);
  }

  async populate(data: DispositionSale) {
    await this.tab.click();
    await expect(
      this.page.getByText('There are no offers indicated with this disposition file.')
    ).toBeVisible();
    await this.appraisal.click();
    await this.fillAppraisal(data);
    await this.save(this.appraisal);
    await this.expectAppraisal(data);
    for (const offer of data.offers) {
      await this.addOffer.click();
      await this.fillOffer(offer);
      await this.save(this.addOffer);
      await this.expectOffer(offer);
    }
    await this.editSale.click();
    await this.fillSale(data);
    await this.save(this.editSale);
    await this.expectSale(data);
  }
}
