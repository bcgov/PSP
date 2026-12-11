import { expect, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

const draftFailure =
  'You cannot complete a file when there are one or more draft agreements, or one or more draft compensations requisitions.';
const draftResolution =
  'Remove any draft compensations requisitions. Agreements should be set to final, cancelled, or removed.';

async function createAcquisition(page: Page, row: 20 | 21) {
  const create = new AcquisitionCreatePage(page);
  const description = row === 20 ? 'Draft Items, No Takes' : 'In-Progress Takes';
  await create.goto();
  await create.setFileNameInput(
    `Automated Acquisition File - ${description} ${randomUUID().slice(0, 8)}`
  );
  await create.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await create.regionSelect.selectOption({ label: 'Northern Region' });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  return page.url();
}

async function date(page: Page, field: string, value: string) {
  const picker = page.locator(`#datepicker-${field}`);
  await picker.fill(value);
  await picker.press('Tab');
}

async function completeAcquisition(page: Page, url: string) {
  await page.goto(url);
  await page.getByRole('tab', { name: 'File Details', exact: true }).click();
  await page.getByTitle('Edit acquisition file', { exact: true }).click();
  await page.locator('#input-fileStatusTypeCode').selectOption({ label: 'Complete' });
  await date(page, 'deliveryDate', 'Sep 9, 2024');
  await date(page, 'estimatedCompletionDate', 'Sep 9, 2023');
  await page.getByTestId('save-button').click();
  const confirmation = page.getByRole('dialog').filter({ hasText: 'Confirm status change' });
  const failure = page.getByRole('dialog').filter({ hasText: 'Error' });
  await expect(confirmation.or(failure).first()).toBeVisible();
  if (await confirmation.isVisible()) {
    await expect(confirmation).toContainText(
      'If you save it, only the administrator can turn it back on.'
    );
    await expect(confirmation).toContainText('Do you want to acknowledge and proceed?');
    await confirmation.getByTestId('ok-modal-button').click();
  }
  return failure.locator('.modal-body');
}

test('Acquisition cannot be completed with a workbook draft agreement', async ({ page }) => {
  const url = await createAcquisition(page, 20);
  await page.getByRole('tab', { name: 'Agreements', exact: true }).click();
  await page.getByRole('button', { name: 'Add Agreement', exact: true }).click();
  await page.locator('#input-agreementStatusTypeCode').selectOption({ label: 'Draft' });
  await page
    .locator('#input-agreementTypeCode')
    .selectOption({ label: 'Optional Lease to Accompany H-179 (P) and H-179 (T)' });
  await page.locator('#input-legalSurveyPlanNum').fill('Plan 003');
  for (const [field, value] of [
    ['agreementDate', 'Dec 5, 2023'],
    ['completionDate', 'Dec 12, 2024'],
    ['terminationDate', 'Dec 12, 2024'],
    ['possessionDate', 'Dec 22, 2024'],
  ]) {
    await date(page, field, value);
  }
  for (const [field, value] of [
    ['purchasePrice', '10000'],
    ['noLaterThanDays', '30'],
    ['depositAmount', '1000'],
  ]) {
    await page.locator(`#input-${field}`).fill(value);
  }
  await page.getByTestId('save-button').click();
  const agreement = page
    .locator('.form-section')
    .filter({ has: page.getByText('Agreement 1', { exact: true }) });
  for (const value of [
    'Draft',
    'Plan 003',
    'Optional Lease to Accompany H-179 (P) and H-179 (T)',
    '$10,000.00',
    '$1,000.00',
    'Dec 5, 2023',
    'Dec 12, 2024',
    'Dec 22, 2024',
  ]) {
    await expect(agreement.getByText(value, { exact: true }).first()).toBeVisible();
  }
  const error = await completeAcquisition(page, url);
  await expect(error).toContainText(draftFailure);
  await expect(error).toContainText(draftResolution);
});

test('Acquisition cannot be completed without takes', async ({ page }) => {
  const url = await createAcquisition(page, 20);
  await expect(await completeAcquisition(page, url)).toHaveText(
    'You cannot complete an acquisition file that has no takes.'
  );
});

test('Acquisition cannot be completed with an in-progress take', async ({ page }) => {
  test.setTimeout(120_000);
  const url = await createAcquisition(page, 21);
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: '015-210-995' }]);
  await properties.save();
  const parcel = page.getByTestId('menu-item-property-0');
  await expect(parcel).toContainText('015-210-995');
  await parcel.click();
  await page.getByRole('tab', { name: 'Takes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Take', exact: true }).click();
  await page.locator('#input-takeTypeCode').selectOption({ label: 'Partial' });
  await page.locator('#input-takeStatusTypeCode').selectOption({ label: 'In-progress' });
  await page.locator('#input-takeSiteContamTypeCode').selectOption({ label: 'No' });
  await page.locator('#input-description').fill('Minimum AF- Take Test');
  for (const field of [
    'isNewHighwayDedication',
    'isAcquiredForInventory',
    'isNewInterestInSrw',
    'isNewLandAct',
    'isNewLicenseToConstruct',
    'isThereSurplus',
    'isLeasePayable',
  ]) {
    await page.locator(`input[name="${field}"][value="${field === 'isLeasePayable'}"]`).check();
  }
  await page.locator('[name="area-sq-meters"]:visible').fill('8989.9990');
  await date(page, 'leasePayableEndDt', 'Sep 9, 2020');
  await page.getByTestId('save-button').click();
  const take = page.getByTestId('take-0');
  for (const value of [
    'Partial',
    'In-progress',
    'Minimum AF- Take Test',
    '8,989.9990',
    'Sep 9, 2020',
  ]) {
    await expect(take.getByText(value, { exact: true }).first()).toBeVisible();
  }
  await expect(await completeAcquisition(page, url)).toHaveText(
    'Please ensure all in-progress property takes have been completed or canceled before completing an Acquisition File.'
  );
});

test('Acquisition cannot be completed with a draft H120 requisition', async ({ page }) => {
  const url = await createAcquisition(page, 20);
  await page.getByRole('tab', { name: 'Compensation', exact: true }).click();
  await page.getByRole('button', { name: 'Add Requisition', exact: true }).click();
  const requisition = page
    .getByTestId('AcquisitionCompensationTable')
    .getByTestId(/^compensation-view-/);
  await requisition.click();
  await expect(page.getByTestId('compensation-status')).toHaveText('Draft');
  const error = await completeAcquisition(page, url);
  await expect(error).toContainText(draftFailure);
  await expect(error).toContainText(draftResolution);
});
