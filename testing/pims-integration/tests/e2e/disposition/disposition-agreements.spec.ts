import { expect, test } from '@playwright/test';
import { dispositionRecord } from '../../../fixtures/disposition.data';
import {
  DispositionPage,
  formatDispositionDate,
} from '../../../pages/disposition/disposition.page';
import { dispositionMoney } from '../../../pages/disposition/disposition-sales.page';

const agreements = [
  {
    status: 'Draft',
    type: 'Agreement of Purchase and Sale (Closed Road) (H179RC)',
    plan: 'Plan 005',
    days: '30',
    deposit: '2000',
    price: '150150',
    dates: {
      agreementDate: '2025-01-01',
      completionDate: '2025-03-30',
      terminationDate: '2025-03-31',
      possessionDate: '2025-04-01',
    },
  },
  {
    status: 'Draft',
    type: 'Agreement of Purchase and Sale (Closed Road) (H179RC)',
    plan: 'Plan 505',
    days: '90',
    deposit: '15000',
    price: '166000.5',
    dates: {
      agreementDate: '2025-02-02',
      completionDate: '2025-04-30',
      terminationDate: '2025-05-01',
      possessionDate: '2025-05-02',
    },
  },
];

test('adds, cancels, edits and removes a test-owned Disposition agreement', async ({ page }) => {
  test.setTimeout(120_000);
  const file = new DispositionPage(page);
  const data = dispositionRecord(16);
  await file.create(data);
  await page.getByRole('tab', { name: 'Agreements', exact: true }).click();
  const add = page.getByRole('button', { name: 'Add Agreement', exact: true });
  const edit = page.getByTitle('Edit Agreement', { exact: true });
  const remove = page.getByTitle('Delete Agreement', { exact: true });
  await expect(add).toBeVisible();
  await expect(edit).toHaveCount(0);

  const fill = async (agreement: (typeof agreements)[number]) => {
    await file.input('agreementStatusTypeCode').selectOption({ label: agreement.status });
    await file.input('agreementTypeCode').selectOption({ label: agreement.type });
    await file.input('legalSurveyPlanNum').fill(agreement.plan);
    for (const [field, value] of Object.entries(agreement.dates)) {
      await file.fillDate(field, value);
    }
    await file.input('purchasePrice').fill(agreement.price);
    await file.input('noLaterThanDays').fill(agreement.days);
    await file.input('depositAmount').fill(agreement.deposit);
  };
  const expectAgreement = async (index: number, agreement: (typeof agreements)[number]) => {
    const section = page.locator('.form-section').filter({
      has: page.getByText(`Agreement ${index + 1}`, { exact: true }),
    });
    for (const value of [
      agreement.plan,
      agreement.status,
      agreement.type,
      dispositionMoney(agreement.price),
      dispositionMoney(agreement.deposit),
      ...Object.values(agreement.dates).map(formatDispositionDate),
    ]) {
      await expect(section.getByText(value, { exact: true })).toBeVisible();
    }
    await expect(section).toContainText(agreement.days);
  };

  await add.click();
  await fill(agreements[0]);
  await file.save.click();
  await expect(edit).toHaveCount(1);
  await expectAgreement(0, agreements[0]);

  await add.click();
  await fill(agreements[1]);
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(file.dialog).toContainText('Do you want to proceed?');
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(edit).toHaveCount(1);
  await add.click();
  await fill(agreements[1]);
  await file.save.click();
  await expect(edit).toHaveCount(2);
  await expectAgreement(1, agreements[1]);

  await edit.first().click();
  await fill(agreements[1]);
  await file.save.click();
  await expectAgreement(0, agreements[1]);
  await remove.last().click();
  await expect(file.dialog).toContainText('You have selected to delete this Agreement.');
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(edit).toHaveCount(1);
  await expectAgreement(0, agreements[1]);
  await file.expectListed(data);
});
