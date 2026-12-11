import { expect, Page, test } from '@playwright/test';
import { leaseConsultations } from '../../../data/leases/lease-consultations.data';
import { createWorkbookLease, expectLeaseListed } from '../../../pages/leases/lease-workflow';
import { selectContact } from '../../../pages/layout/select-contact';

type Consultation = typeof leaseConsultations[number];

async function fillConsultation(page: Page, data: Consultation) {
  await page.locator('#input-consultationTypeCode').selectOption({ label: data.type });
  if (data.description) {
    await page.locator('#input-otherDescription').fill(data.description);
  }
  const requested = page.locator('#datepicker-requestedOn');
  await requested.fill(data.requested);
  await requested.press('Tab');
  await selectContact(page, page.getByTitle('Select Contact', { exact: true }), data.contact);
  if (data.primary) {
    await page.locator('#input-primaryContactId').selectOption({ label: data.primary });
  }
  await page.locator('#input-isResponseReceived').selectOption({ label: data.received });
  if (data.receivedOn) {
    const received = page.locator('#datepicker-responseReceivedDate');
    await received.fill(data.receivedOn);
    await received.press('Tab');
  }
  await page.locator('#input-consultationOutcomeTypeCode').selectOption({ label: data.outcome });
  await page.locator('#input-comment').fill(data.comment);
}

test('creates all workbook Lease consultation types, updates Engineering and deletes Other', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const number = await createWorkbookLease(page, 'standard');
  const tab = page.getByRole('tab', { name: 'Approval/Consultations', exact: true });
  const add = page.getByRole('button', { name: 'Add Approval / Consultation', exact: true });
  const groups = page.getByTestId(/^consultation-group-section-/);
  const group = (type: string) => groups.filter({ has: page.getByText(type, { exact: true }) });
  const expand = async (type: string) => {
    const section = group(type);
    const edit = section.getByTitle('Edit Consultation', { exact: true });
    if (!(await edit.isVisible())) {
      await section.getByText(type, { exact: true }).click();
    }
    await expect(edit).toBeVisible();
    return section;
  };
  const expectConsultation = async (data: Consultation) => {
    const section = await expand(data.type);
    const entry = section.getByTestId(/^consultation-\d+$/);
    for (const value of [
      data.requested,
      data.contact,
      data.primary,
      data.received,
      data.receivedOn,
      data.outcome,
      data.comment,
      data.description,
    ].filter(Boolean)) {
      await expect(entry.getByText(value, { exact: true })).toBeVisible();
    }
  };

  await tab.click();
  await expect(page.getByText('Approval / Consultations', { exact: true })).toBeVisible();
  await expect(groups).toHaveCount(8);
  for (const data of leaseConsultations.slice(0, 8)) {
    await expect(group(data.type)).toBeVisible();
  }
  await add.click();
  for (const field of [
    'consultationTypeCode',
    'isResponseReceived',
    'consultationOutcomeTypeCode',
    'comment',
  ]) {
    await expect(page.locator(`#input-${field}`)).toBeVisible();
  }
  await expect(page.locator('#datepicker-requestedOn')).toBeVisible();
  await expect(page.getByTitle('Select Contact', { exact: true })).toBeVisible();
  await page.getByTestId('cancel-button').click();

  for (const data of leaseConsultations.slice(0, 8)) {
    await add.click();
    await fillConsultation(page, data);
    await page.getByTestId('save-button').click();
    await expect(add).toBeVisible();
    await expectConsultation(data);
  }

  const updated = leaseConsultations[8];
  await (await expand(updated.type)).getByTitle('Edit Consultation', { exact: true }).click();
  await fillConsultation(page, updated);
  await page.getByTestId('save-button').click();
  await expect(add).toBeVisible();
  await expectConsultation(updated);
  const other = await expand('Other');
  await other.getByTitle('Delete Consultation', { exact: true }).click();
  const dialog = page.getByRole('dialog').filter({ hasText: 'Delete Consultation' });
  await expect(dialog).toContainText('You have selected to delete this Consultation.');
  await expect(dialog).toContainText('Do you want to proceed?');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(other.getByTestId(/^consultation-\d+$/)).toHaveCount(0);
  await expectLeaseListed(page, number);
});
