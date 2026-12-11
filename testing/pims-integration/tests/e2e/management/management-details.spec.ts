import { randomUUID } from 'node:crypto';
import type { Locator } from '@playwright/test';
import { test, expect } from '../../../fixtures/management.fixtures';
import {
  draftManagementDetails,
  editedManagementDetails,
  ManagementDetailsData,
} from '../../../data/management/management-details.data';
import { ManagementListPage } from '../../../pages/management/management-list.page';
import { NotesListPage } from '../../../pages/notes/notes-list.page';

async function setPrimaryContact(select: Locator, assigned: Locator, name: string) {
  await expect(select.or(assigned).first()).toBeVisible();
  if (await select.isVisible()) {
    await select.selectOption({ label: name });
    await expect(select.locator('option:checked')).toHaveText(name);
    return;
  }
  await expect(assigned).toBeVisible();
}

test('creates, cancels and saves changes to Management File details', async ({
  page,
  managementCreatePage: create,
  managementSummaryPage: details,
}) => {
  test.setTimeout(150_000);
  const suffix = randomUUID().slice(0, 8);
  const name = `Automated Management File - File Details ${suffix}`;
  const updatedName = `Automated Management File - Update File Details ${suffix}`;
  await create.goto();
  await expect(page.getByTestId('form-title')).toHaveText('Create Management File');
  for (const field of [
    '#typeahead-project',
    '#input-fundingTypeCode',
    '#input-fileName',
    '#input-legacyFileNum',
    '#input-purposeTypeCode',
    '#input-additionalDetails',
    '#input-regionCode',
  ]) {
    await expect(page.locator(field)).toBeVisible();
  }
  await expect(create.noticeOfClaimReceivedDateInput).toBeVisible();
  await expect(create.noticeOfClaimCommentInput).toBeVisible();
  await expect(page.getByTestId('add-team-member')).toBeVisible();
  await create.setFileNameInput(name);
  await create.filePurposeInput.selectOption({ label: draftManagementDetails.purpose });
  await create.saveNewFile();
  await expect(details.fileDetailsTab).toBeVisible();

  const edit = page.getByTitle('Edit management file', { exact: true });
  const dialog = page.getByRole('dialog');
  const list = new ManagementListPage(page, 'files');
  const notes = new NotesListPage(page);
  const fileNumberHeader = page.getByTestId('mgmt-fileId');
  await expect(fileNumberHeader).toHaveText(/\S/);
  const fileNumber = (await fileNumberHeader.innerText()).trim();

  const fillEdit = async (data: ManagementDetailsData, fileName: string) => {
    await edit.click();
    await expect(page.getByText('Responsible payer:', { exact: true })).toBeVisible();
    await page.locator('#input-fileStatusTypeCode').selectOption({ label: data.status });
    await page.locator('#typeahead-project').fill(data.projectName);
    const project = page.getByRole('option').filter({ hasText: data.projectCode });
    await expect(
      project,
      `Project lookup should find ${data.projectCode} ${data.projectName}`
    ).toBeVisible();
    await project.click();
    await page.locator('#input-productId').selectOption({ label: data.product });
    await page.locator('#input-fundingTypeCode').selectOption({ label: data.funding });
    await create.setFileNameInput(fileName);
    await page.locator('#input-legacyFileNum').fill(data.reference);
    await create.filePurposeInput.selectOption({ label: data.purpose });
    await page.locator('#input-additionalDetails').fill(data.details);
    await page.locator('#input-regionCode').selectOption({ label: data.region });
    const members = page.getByTestId(/^teamMemberRow\[/);
    const currentMemberCount = await members.count();
    for (let i = 0; i < currentMemberCount; i++) {
      await page.getByTestId('team.0.remove-button').click();
      await dialog
        .filter({ hasText: 'Remove Team Member' })
        .getByRole('button', { name: 'Yes', exact: true })
        .click();
    }
    for (const [index, member] of data.team.entries()) {
      await page.getByTestId('add-team-member').click();
      const row = members.nth(index);
      await row.getByTestId('select-profile').selectOption({ label: member.role });
      await row.getByTitle('Select Contact').click();
      const picker = dialog.filter({ hasText: 'Select Contact' });
      await picker.getByPlaceholder('Name', { exact: true }).fill(member.contact);
      await picker.locator('#search-button').click();
      await picker
        .getByTestId('contactsTable')
        .getByRole('row')
        .filter({ has: page.getByRole('cell', { name: member.contact, exact: true }) })
        .first()
        .getByRole('radio')
        .check();
      await picker.getByRole('button', { name: 'Select', exact: true }).click();
      for (const primaryContact of [member.primaryContact].filter((value) => value !== undefined)) {
        const select = page.locator(`[id="input-team.${index}.primaryContactId"]`);
        const assigned = page.getByText(primaryContact, { exact: true });
        await setPrimaryContact(select, assigned, primaryContact);
      }
    }
    await create.setNoticeOfClaimReceivedDateInput(data.date);
    await create.noticeOfClaimReceivedDateInput.press('Tab');
    await create.setNoticeOfClaimCommentInput(data.comment);
  };

  const expectDetails = async (data: ManagementDetailsData, fileName: string) => {
    const header = page.getByTestId('mgmt-file-header');
    await expect(header.getByTestId('mgmt-fileId')).toHaveText(fileNumber);
    await expect(header.getByTestId('mgmt-file-name')).toHaveText(fileName);
    await expect(header.getByTestId('mgmt-file-project')).toContainText(data.projectCode);
    await expect(header.getByTestId('mgmt-file-product')).toHaveText(/\S/);
    for (const label of ['Created:', 'Updated:']) {
      const audit = header.getByText(label, { exact: true }).locator('..');
      await expect(audit).toContainText(/\d{4}\s+by\s+\S/);
    }
    for (const [field, value] of Object.entries({
      status: data.status,
      'file-name': fileName,
      purpose: data.purpose,
      funding: data.funding,
      'legacy-file-number': data.reference,
      'additional-details': data.details,
    })) {
      await expect(page.getByTestId(`management-${field}`)).toHaveText(value);
    }
    await expect(page.getByTestId('management-project')).toContainText(data.projectCode);
    await expect(page.getByTestId('management-project')).toContainText(data.projectName);
    await expect(page.getByTestId('management-product')).toHaveText(data.product);
    await expect(page.getByText(data.region, { exact: true })).toBeVisible();
    await expect(page.getByText(data.date, { exact: true })).toBeVisible();
    await expect(page.getByText(data.comment, { exact: true })).toBeVisible();
    for (const member of data.team) {
      await expect(page.getByRole('link', { name: member.contact, exact: true })).toBeVisible();
      await expect(page.getByText(`${member.role}:`, { exact: true })).toBeVisible();
    }
    for (const primaryContact of data.team.flatMap((member) => member.primaryContact ?? [])) {
      await expect(page.getByRole('link', { name: primaryContact, exact: true })).toBeVisible();
    }
  };

  await fillEdit(draftManagementDetails, name);
  await create.confirmButtonClick();
  await expectDetails(draftManagementDetails, name);
  await notes.navigateNotesTab();
  await expect(
    notes.noteListTable.getByText('Management File status changed from Active to Draft')
  ).toBeVisible();

  await list.goto();
  await list.searchByFile(fileNumber);
  await list.openFile(fileNumber);

  await fillEdit(editedManagementDetails, updatedName);
  await create.cancelButtonClick();
  await dialog
    .filter({ hasText: 'Do you want to proceed?' })
    .getByTestId('ok-modal-button')
    .click();
  await expectDetails(draftManagementDetails, name);
  await fillEdit(editedManagementDetails, updatedName);
  await create.confirmButtonClick();
  await expectDetails(editedManagementDetails, updatedName);
  await notes.navigateNotesTab();
  await expect(
    notes.noteListTable.getByText('Management File status changed from Draft to Cancelled')
  ).toBeVisible();

  await list.goto();
  await list.searchByFile(fileNumber);
  const row = list.rows.filter({ has: page.getByRole('link', { name: fileNumber, exact: true }) });
  await expect(row.getByRole('cell').nth(1)).toHaveText(updatedName);
  await expect(row.getByRole('cell').nth(2)).toHaveText(editedManagementDetails.region);
  await expect(row.getByRole('cell').nth(3)).toHaveText(editedManagementDetails.reference);
  await expect(row.getByRole('cell').nth(4)).toContainText(editedManagementDetails.projectName);
  await expect(row.getByRole('cell').nth(5)).toHaveText(editedManagementDetails.purpose);
  await expect(row.getByRole('cell').nth(6)).toContainText(editedManagementDetails.team[0].contact);
  await expect(row.getByRole('cell').last()).toHaveText(editedManagementDetails.status);
});
