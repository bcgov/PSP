import { expect, Locator, Page, test } from '@playwright/test';
import { leaseDeposits } from '../../../data/leases/lease-deposits.data';
import { createWorkbookLease, expectLeaseListed } from '../../../pages/leases/lease-workflow';
import { selectContact } from '../../../pages/layout/select-contact';

type Deposit = typeof leaseDeposits[number];
const money = (value: string) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(Number(value));

async function fillDeposit(page: Page, dialog: Locator, data: Deposit) {
  await dialog.locator('#input-depositTypeCode').selectOption({ label: data.type });
  if (data.other) {
    await dialog.locator('#input-otherTypeDescription').fill(data.other);
  }
  await dialog.locator('#input-description').fill(data.description);
  await dialog.locator('#input-amountPaid').fill(data.amount);
  const date = dialog.locator('#datepicker-depositDate');
  await date.fill(data.paidOn);
  await date.press('Tab');
  await selectContact(page, dialog.getByTitle('Select Contact', { exact: true }), data.holder);
  await dialog.getByTestId('ok-modal-button').click();
  await expect(dialog).toBeHidden();
}

async function returnDeposit(page: Page, data: Deposit) {
  const dialog = page.getByRole('dialog').filter({ hasText: 'Return a Deposit' });
  for (const [label, value] of [
    ['Deposit type', data.other ? `Other - ${data.other}` : data.type],
    ['Deposit amount', money(data.amount)],
  ]) {
    await expect(
      dialog.getByText(`${label}:`, { exact: true }).locator('xpath=../following-sibling::div')
    ).toHaveText(value);
  }
  for (const [field, value] of [
    ['terminationDate', data.terminatedOn],
    ['returnDate', data.returnedOn],
  ]) {
    const date = dialog.locator(`#datepicker-${field}`);
    await date.fill(value);
    await date.press('Tab');
  }
  for (const [field, value] of [
    ['claimsAgainst', data.claims],
    ['returnAmount', data.returned],
    ['interestPaid', data.interest],
  ]) {
    await dialog.locator(`#input-${field}`).fill(value);
  }
  await selectContact(page, dialog.getByTitle('Select Contact', { exact: true }), data.payee);
  await dialog.getByTestId('ok-modal-button').click();
  await expect(dialog).toBeHidden();
}

test('creates and returns two Lease deposits, saves notes, edits and deletes deposits', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const number = await createWorkbookLease(page, 'standard');
  const tab = page.getByRole('tab', { name: 'Deposit', exact: true });
  await tab.click();
  const add = page.getByRole('button', { name: 'Add a deposit', exact: true });
  const received = page.getByTestId('securityDepositsTable');
  const returned = page.getByTestId('securityDepositReturnsTable');
  const row = (table: Locator, value: string) =>
    table
      .locator('.tbody')
      .getByRole('row')
      .filter({
        has: page.getByRole('cell', { name: value, exact: true }),
      });
  for (const [table, headers] of [
    [
      received,
      ['Deposit type', 'Description', 'Amount paid', 'Paid date', 'Deposit holder', 'Actions'],
    ],
    [
      returned,
      [
        'Deposit type',
        'Termination or Surrender date',
        'Deposit amount',
        'Claims against deposit',
        'Returned amount (without interest)',
        'Interest paid',
        'Return date',
        'Payee name',
        'Actions',
      ],
    ],
  ] as const) {
    for (const header of headers) {
      await expect(table.getByRole('columnheader', { name: header, exact: true })).toBeVisible();
    }
    await expect(table).toContainText('There is no corresponding data');
  }
  const addDialog = page.getByRole('dialog').filter({ hasText: 'Add a Deposit' });
  await add.click();
  for (const selector of [
    '#input-depositTypeCode',
    '#input-description',
    '#input-amountPaid',
    '#datepicker-depositDate',
  ]) {
    await expect(addDialog.locator(selector)).toBeVisible();
  }
  await expect(addDialog.getByTitle('Select Contact', { exact: true })).toBeVisible();
  await addDialog.getByRole('button', { name: 'No', exact: true }).click();
  await expect(addDialog).toBeHidden();

  const depositType = (data: Deposit) => (data.other ? `${data.other} (Other)` : data.type);
  const expectDeposit = async (data: Deposit) => {
    const item = row(received, data.description);
    for (const value of [
      depositType(data),
      data.description,
      money(data.amount),
      data.paidOn,
      data.holder,
    ]) {
      await expect(item.getByRole('cell', { name: value, exact: true })).toBeVisible();
    }
    for (const title of ['edit deposit', 'return deposit', 'delete deposit']) {
      await expect(item.getByRole('button', { name: title, exact: true })).toBeVisible();
    }
    return item;
  };
  for (const data of leaseDeposits.slice(0, 2)) {
    await add.click();
    await fillDeposit(page, addDialog, data);
    const item = await expectDeposit(data);
    await item.getByRole('button', { name: 'return deposit', exact: true }).click();
    await returnDeposit(page, data);
    const returnedRow = row(returned, depositType(data));
    await expect(returnedRow.getByRole('cell')).toHaveText([
      depositType(data),
      data.terminatedOn,
      money(data.amount),
      money(data.claims),
      money(data.returned),
      money(data.interest),
      data.returnedOn,
      data.payee,
      '',
    ]);
    await expect(returnedRow.getByTitle('edit deposit return', { exact: true })).toBeVisible();
    await expect(returnedRow.getByTitle('delete deposit return', { exact: true })).toBeVisible();
  }
  await page.getByTestId('edit-comments').click();
  const notes = 'Automation Test - Deposit Notes';
  await page.locator('#input-returnNotes').fill(notes);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(notes, { exact: true })).toBeVisible();
  await expectLeaseListed(page, number);
  await page.getByRole('link', { name: number, exact: true }).click();
  await tab.click();
  const firstReturn = row(returned, depositType(leaseDeposits[0]));
  await firstReturn.getByTitle('delete deposit return', { exact: true }).click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Delete Deposit Return' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(firstReturn).toHaveCount(0);
  await row(received, leaseDeposits[1].description)
    .getByTitle('edit deposit', { exact: true })
    .click();
  await fillDeposit(
    page,
    page.getByRole('dialog').filter({ hasText: 'Edit Deposit' }),
    leaseDeposits[2]
  );
  await expectDeposit(leaseDeposits[2]);
  const firstDeposit = row(received, leaseDeposits[0].description);
  await firstDeposit.getByTitle('delete deposit', { exact: true }).click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Delete Deposit' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(firstDeposit).toHaveCount(0);
  await expectLeaseListed(page, number);
});
