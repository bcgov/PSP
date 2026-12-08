import { expect, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { acquisitionAgreements } from '../../../fixtures/acquisition-agreements.data';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import {
  DispositionPage,
  formatDispositionDate,
} from '../../../pages/disposition/disposition.page';
import { dispositionMoney } from '../../../pages/disposition/disposition-sales.page';

type Agreement = (typeof acquisitionAgreements)[number];

async function fillAgreement(page: Page, agreement: Agreement) {
  const form = new DispositionPage(page);
  await form.input('agreementStatusTypeCode').selectOption({ label: agreement.status });
  await form.input('agreementTypeCode').selectOption({ label: agreement.type });
  await form.input('legalSurveyPlanNum').fill(agreement.plan);
  if (agreement.reason && agreement.status === 'Cancelled') {
    await form.input('cancellationNote').fill(agreement.reason);
  }
  for (const [field, value] of Object.entries(agreement.dates)) {
    await form.fillDate(field, value);
  }
  await form.input('purchasePrice').fill(agreement.price);
  await form.input('noLaterThanDays').fill(agreement.days);
  await form.input('depositAmount').fill(agreement.deposit);
}

async function expectAgreement(page: Page, index: number, agreement: Agreement) {
  const section = page.locator('.form-section').filter({
    has: page.getByText(`Agreement ${index + 1}`, { exact: true }),
  });
  for (const [label, value] of [
    ['Agreement status', agreement.status],
    ['Legal survey plan', agreement.plan],
    ['Agreement type', agreement.type],
    ['Agreement date', formatDispositionDate(agreement.dates.agreementDate)],
    ['Completion date', formatDispositionDate(agreement.dates.completionDate)],
    ['Termination date', formatDispositionDate(agreement.dates.terminationDate)],
    ['Possession date', formatDispositionDate(agreement.dates.possessionDate)],
    ['Purchase price', dispositionMoney(agreement.price)],
    ['Deposit due no later than', `${agreement.days} days`],
    ['Deposit amount', dispositionMoney(agreement.deposit)],
  ]) {
    const field = section.getByText(`${label}:`, { exact: true });
    await expect(field.locator('xpath=../following-sibling::div')).toHaveText(value);
  }
  if (agreement.reason) {
    const reason = section
      .getByText('Cancellation reason:', { exact: true })
      .locator('xpath=../following-sibling::div');
    // The workbook expects a reason even on one Draft row. Preserve the assertion and run the remaining steps.
    await expect.soft(reason).toHaveText(agreement.reason);
  }
}

test('creates, discards, edits and deletes workbook Acquisition file agreements', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const create = new AcquisitionCreatePage(page);
  const name = `Automated Acquisition File - Agreements ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.regionSelect.selectOption({ label: 'South Coast Region' });
  await create.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  const fileUrl = page.url();
  const tab = page.getByRole('tab', { name: 'Agreements', exact: true });
  const add = page.getByRole('button', { name: 'Add Agreement', exact: true });
  const edit = page.getByTitle('Edit Agreement', { exact: true });
  const remove = page.getByTitle('Delete Agreement', { exact: true });
  const save = page.getByTestId('save-button');
  const dialog = page.getByRole('dialog');
  await tab.click();
  await expect(add).toBeVisible();
  await expect(
    page.getByText('There are no agreements indicated in this file.', { exact: true })
  ).toBeVisible();
  await expect(edit).toHaveCount(0);
  for (const [index, agreement] of acquisitionAgreements.slice(0, 4).entries()) {
    await add.click();
    await fillAgreement(page, agreement);
    await save.click();
    await expect(edit).toHaveCount(index + 1);
    await expectAgreement(page, index, agreement);
  }

  await page.goto(fileUrl);
  await tab.click();
  await add.click();
  await fillAgreement(page, acquisitionAgreements[4]);
  await page.getByTestId('cancel-button').click();
  await expect(dialog).toContainText('Do you want to proceed?');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(edit).toHaveCount(4);
  await add.click();
  await fillAgreement(page, acquisitionAgreements[4]);
  await save.click();
  await expect(edit).toHaveCount(5);
  await expectAgreement(page, 4, acquisitionAgreements[4]);
  await edit.nth(1).click();
  await fillAgreement(page, acquisitionAgreements[5]);
  await save.click();
  await expectAgreement(page, 1, acquisitionAgreements[5]);
  await remove.last().click();
  await expect(dialog).toContainText('You have selected to delete this Agreement.');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(edit).toHaveCount(4);
});
