import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { dispositionRecord } from '../../../fixtures/disposition.data';
import { ManagementDocumentData } from '../../../fixtures/management-documents.data';
import { DispositionPage } from '../../../pages/disposition/disposition.page';
import { ManagementDocumentsPage } from '../../../pages/management/management-documents.page';
import { NotesListPage } from '../../../pages/notes/notes-list.page';

const uploaded: ManagementDocumentData[] = [
  {
    type: 'Certificate of compliance',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Create automatic document in a Property Management Tab',
    },
  },
  {
    type: 'Enhanced referral records',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR:
        'Create The Referral Record for both incoming and outgoing referrals for a Property Management',
    },
  },
  {
    type: 'First Nations Strength of Claim Report',
    status: 'Signed',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a First Nations Strength of Claim Report digital document',
    },
  },
  {
    type: 'Miscellaneous notes (LTSA)',
    status: 'Final',
    metadata: {
      PID: '876-890-431',
    },
  },
  {
    type: 'Notice of claims/Litigation documents',
    status: 'Amended',
    metadata: {
      SHORT_DESCRIPTOR:
        'Creating a Notice of claims/Litigation documents for a Property Management File',
    },
  },
  {
    type: 'Order in Council (OIC)',
    status: 'Cancelled',
    metadata: {
      OIC_NUMBER: '89997',
      OIC_ROUTE_NUMBER: 'Route 0225',
      OIC_TYPE: 'OIC Test',
      ROAD_NAME: 'The Amazing Translink road',
      YEAR: '1997',
    },
  },
  {
    type: 'Purchase and Sale Agreement',
    status: 'None',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Purchase and Sale Agreement digital document',
    },
  },
  {
    type: 'Record of negotiation',
    status: 'Draft',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Record of negotiation digital file',
    },
  },
  {
    type: 'Release of claims',
    status: 'Approved',
    metadata: {
      SHORT_DESCRIPTOR: 'Creating a new Release of claims digital file',
    },
  },
];
const edited = {
  type: 'Transfer of administration',
  status: 'Signed',
  metadata: {
    ROAD_NAME: 'The happy road',
    DATE_SIGNED: '2000-10-01',
    MOTI_FILE_NUMBER: '7899-000',
    TRANSFER_NUMBER: '1237878GH78988',
  },
};

test('uploads, edits, filters, sorts and removes a Disposition document', async ({ page }) => {
  test.setTimeout(240_000);
  const data = dispositionRecord(10);
  const file = new DispositionPage(page);
  await file.create(data);
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new ManagementDocumentsPage(page);
  await documents.expectListControls();
  const id = randomUUID().slice(0, 8);
  const names = uploaded.map((_, index) => `PSP-disposition-${id}-${index + 1}.txt`);
  await documents.uploadAll(names, uploaded);
  for (const [index, document] of uploaded.entries()) {
    await documents.open(names[index]);
    await documents.edit();
    await documents.fillMetadata(document);
    await documents.save();
    await documents.open(names[index]);
    await documents.expectDetails(document);
    await documents.close();
  }
  await documents.cancelStagedUpload();

  const name = names[0];
  await documents.open(name);
  await documents.edit();
  await documents.dialog.locator('#input-fileName').fill('Admision 2025-12-01');
  await documents.dialog.locator('#input-documentTypeId').selectOption({ label: edited.type });
  await documents.dialog.getByRole('button', { name: 'No', exact: true }).click();
  await file.dialog
    .filter({ hasText: 'Do you want to proceed?' })
    .getByTestId('ok-modal-button')
    .click();
  await documents.expectDetails(uploaded[0]);
  await documents.edit();
  await documents.dialog.locator('#input-documentTypeId').selectOption({ label: edited.type });
  await documents.dialog
    .locator('#input-documentStatusCode')
    .selectOption({ label: edited.status });
  await documents.fillMetadata(edited);
  await documents.save();
  await documents.open(name);
  await documents.expectDetails(edited);
  await documents.close();
  for (const size of [5, 10, 20]) {
    await documents.pageSize.click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(documents.rows).toHaveCount(Math.min(size, names.length));
  }
  for (const [column, index] of [
    ['documentType', 0],
    ['fileName', 1],
    ['statusTypeCode', 3],
  ] as const) {
    const sort = documents.table.getByTestId(`sort-column-${column}`);
    const value = documents.rows.first().getByRole('cell').nth(index);
    await sort.click();
    const first = await value.innerText();
    await sort.click();
    await expect(value).not.toHaveText(first);
  }
  await documents.list.documentTypesDropDownList.selectOption({ label: edited.type });
  await documents.list.documentSearchButton.click();
  await expect(documents.row(name)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentFileNameInput.fill('PSP');
  await documents.list.documentSearchButton.click();
  await expect(documents.row(name)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentStatusesDropDownList.selectOption({ label: edited.status });
  await documents.list.documentSearchButton.click();
  await expect(documents.row(name)).toBeVisible();
  await documents
    .row(name)
    .getByTestId(/^document-delete-button-/)
    .click();
  await file.dialog.filter({ hasText: 'Delete a document' }).getByTestId('ok-modal-button').click();
  await expect(documents.row(name)).toHaveCount(0);
  await file.expectListed(data);
});

test('creates, cancels, edits, paginates and deletes a Disposition note', async ({ page }) => {
  test.setTimeout(180_000);
  const data = dispositionRecord(11);
  const file = new DispositionPage(page);
  await file.create(data);
  const notes = new NotesListPage(page);
  await notes.navigateNotesTab();
  for (const item of [
    notes.addNoteButton,
    notes.noteListColumn,
    notes.noteListCreateDateColumn,
    notes.noteListUpdatedColumn,
  ]) {
    await expect(item).toBeVisible();
  }
  await expect(
    notes.noteListTable.getByText('No matching Notes found', { exact: true })
  ).toBeVisible();
  const editor = file.dialog.getByTestId('note-field');
  const rows = notes.noteListTable.locator('.tbody').getByRole('row');
  const note = (index: number) => `Automation Functional Testing - Note ${index}`;
  const replacement = 'Automation Testing from a Disposition File - Updated note';
  const row = (text: string) =>
    rows.filter({ has: page.getByRole('cell', { name: text, exact: true }) });
  const discard = async () => {
    await file.dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    const confirm = file.dialog.filter({ hasText: 'Do you want to proceed?' });
    await expect(confirm).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await confirm.getByTestId('ok-modal-button').click();
    await expect(file.dialog).toBeHidden();
  };
  const save = async () => {
    await file.dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(file.dialog).toBeHidden();
  };
  await notes.addNoteButton.click();
  await expect(file.dialog.getByText('Type a note:', { exact: true })).toBeVisible();
  await editor.fill(note(1));
  await discard();
  await expect(row(note(1))).toHaveCount(0);
  for (let index = 1; index <= 12; index++) {
    await notes.addNoteButton.click();
    await editor.fill(note(index));
    await save();
  }
  const edit = async () => {
    await row(note(11)).getByTitle('View Note', { exact: true }).click();
    await expect(file.dialog.getByTitle('Note', { exact: true })).toHaveValue(note(11));
    await file.dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await expect(file.dialog.getByTestId('notes-created-date')).toContainText('TRANPSP1');
    await expect(file.dialog.getByTestId('notes-updated-date')).toContainText('TRANPSP1');
    await editor.fill(replacement);
  };
  await edit();
  await discard();
  await expect(row(note(11))).toBeVisible();
  await edit();
  await save();
  await expect(row(replacement)).toBeVisible();
  for (const size of [5, 10]) {
    await notes.noteListTable.getByTestId('input-page-size').click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(rows).toHaveCount(size);
  }
  await row(replacement).getByTitle('Delete Note', { exact: true }).click();
  await expect(file.dialog).toContainText('Are you sure you want to delete this note?');
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(row(replacement)).toHaveCount(0);
  await file.expectListed(data);
});
