import { randomUUID } from 'node:crypto';
import { test, expect } from '../../../fixtures/management.fixtures';
import { NotesListPage } from '../../../pages/notes/notes-list.page';
import { ManagementListPage } from '../../../pages/management/management-list.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

test('creates, edits and deletes notes on a Management file', async ({
  page,
  managementCreatePage,
  managementSummaryPage,
}) => {
  test.setTimeout(120_000);
  const name = `Automated Management File - Notes ${randomUUID()}`;
  await managementCreatePage.goto();
  await managementCreatePage.setFileNameInput(name);
  await managementCreatePage.filePurposeInput.selectOption({ label: 'Encampments' });
  await managementCreatePage.saveNewFile();
  await expect(managementSummaryPage.fileDetailsTab).toBeVisible();

  const parcel = '027-928-837';
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([{ type: 'PID', value: parcel }]);
  await properties.save();

  const notes = new NotesListPage(page);
  await notes.navigateNotesTab();
  await expect(notes.noteListColumn).toHaveText('Note');
  await expect(notes.noteListCreateDateColumn).toHaveText('Created date');
  await expect(notes.noteListUpdatedColumn).toHaveText('Last updated by');
  await expect(notes.noteListActionsColumn).toHaveText('Actions');

  const propertyNotes = page.getByTestId('property-notes-summary');
  await expect(propertyNotes.getByText('Property Notes', { exact: true })).toBeVisible();
  await expect(propertyNotes.getByTestId('tooltip-icon-property-note-summary')).toBeVisible();
  for (const heading of ['Property Name', 'Note', 'Created date', 'Last updated by', 'Actions']) {
    await expect(
      propertyNotes.getByRole('columnheader', { name: heading, exact: true })
    ).toBeVisible();
  }
  for (const sort of ['appCreateTimestamp', 'appLastUpdateUserid']) {
    await expect(propertyNotes.getByTestId(`sort-column-${sort}`)).toBeVisible();
  }

  const dialog = page.getByRole('dialog');
  const editor = dialog.getByTestId('note-field');
  const discard = dialog
    .filter({ hasText: 'Do you want to proceed?' })
    .getByTestId('ok-modal-button');
  const notesToCreate = Array.from(
    { length: 12 },
    (_, i) => `Automation Functional Testing - Note ${i + 1}`
  );
  const firstNote = notesToCreate[0];
  const replacement = 'Automation Testing from a Management File - Updated note';
  const noteRow = (note: string) =>
    notes.noteListTable.getByRole('row').filter({
      has: page.getByRole('cell', { name: note, exact: true }),
    });

  await notes.addNoteButton.click();
  await editor.fill(firstNote);
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await discard.click();
  await expect(dialog).toBeHidden();
  await expect(noteRow(firstNote)).toHaveCount(0);

  for (const note of notesToCreate) {
    await notes.addNoteButton.click();
    await editor.fill(note);
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(dialog).toBeHidden();
  }

  await notes.noteListTable.getByTestId('input-page-size').click();
  await page.getByTitle('menu-item-20', { exact: true }).click();
  await expect(notes.noteListTable.locator('.tbody').getByRole('row')).toHaveCount(12);
  await noteRow(firstNote).getByTitle('View Note').click();
  await dialog.getByRole('button', { name: 'edit', exact: true }).click();
  await expect(editor).toHaveValue(firstNote);
  await editor.fill(replacement);
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await discard.click();
  await expect(dialog).toBeHidden();
  await expect(noteRow(firstNote)).toBeVisible();

  await noteRow(firstNote).getByTitle('View Note').click();
  await dialog.getByRole('button', { name: 'edit', exact: true }).click();
  await editor.fill(replacement);
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(noteRow(replacement)).toBeVisible();
  await noteRow(replacement).getByTitle('Delete Note').click();
  await dialog.getByTestId('ok-modal-button').click();
  await expect(noteRow(replacement)).toHaveCount(0);
  await expect(notes.noteListTable.locator('.tbody').getByRole('row')).toHaveCount(11);

  const parcelLink = page.getByTestId('menu-item-property-0');
  await expect(parcelLink).toContainText(parcel);
  await parcelLink.click();
  await notes.navigateNotesTab();
  const relatedNotes = page.getByTestId('management-notes-summary');
  await expect(relatedNotes.getByText('Management File Notes', { exact: true })).toBeVisible();
  const relatedRows = relatedNotes.getByRole('row').filter({
    has: page.getByRole('link', { name: `M-${name}`, exact: true }),
  });
  await expect(
    relatedRows.getByText(notesToCreate[notesToCreate.length - 1], { exact: true })
  ).toBeVisible();
  await expect(relatedRows.getByText(replacement, { exact: true })).toHaveCount(0);

  const list = new ManagementListPage(page, 'files');
  await list.goto();
  await list.searchByFile(name);
  await expect(list.rows.getByRole('cell', { name, exact: true })).toBeVisible();
});
