import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { NotesListPage } from '../../../pages/notes/notes-list.page';

test('creates, edits and deletes its own Property notes and follows related note links', async ({
  page,
}) => {
  test.setTimeout(120_000);
  // Properties row 3; Notes rows 13 and 14.
  await page.goto('/properties/list');
  await page.locator('#input-searchBy').selectOption({ label: 'PID' });
  await page.getByPlaceholder('Enter a PID').fill('006-482-473');
  await page.locator('#search-button').click();
  const property = page
    .getByTestId('propertiesTable')
    .getByRole('row')
    .filter({
      has: page.getByRole('cell', { name: '006-482-473', exact: true }),
    });
  await property.getByTestId('view-prop-tab').click();
  for (const tab of ['Title', 'Value', 'Property Details']) {
    await page.getByRole('tab', { name: tab, exact: true }).click();
  }
  const notes = new NotesListPage(page);
  await notes.navigateNotesTab();
  for (const control of [
    notes.addNoteButton,
    notes.noteListColumn,
    notes.noteListCreateDateColumn,
    notes.noteListUpdatedColumn,
  ]) {
    await expect(control).toBeVisible();
  }
  const dialog = page.getByRole('dialog');
  const editor = dialog.getByTestId('note-field');
  const rows = notes.noteListTable.locator('.tbody').getByRole('row');
  const findNote = (value: string) =>
    rows.filter({
      has: page.getByRole('cell', { name: value, exact: true }),
    });
  const suffix = randomUUID().slice(0, 8);
  const newNotes = [1, 2, 3].map(
    (index) => `Automation Functional Testing - Note Test Property ${index} ${suffix}`
  );
  const replacement = `Automation Testing from a Management File - Updated note ${suffix}`;
  const discard = async () => {
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    const confirm = dialog.filter({ hasText: 'Confirm Changes' });
    await expect(confirm).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await expect(confirm).toContainText('Do you want to proceed?');
    await confirm.getByTestId('ok-modal-button').click();
    await expect(dialog).toBeHidden();
  };
  const save = async () => {
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(dialog).toBeHidden();
  };
  await notes.addNoteButton.click();
  await expect(dialog.getByText('Notes', { exact: true })).toBeVisible();
  await expect(dialog.getByText('Type a note:', { exact: true })).toBeVisible();
  await editor.fill(newNotes[0]);
  await discard();
  await expect(findNote(newNotes[0])).toHaveCount(0);
  for (const note of newNotes) {
    await notes.addNoteButton.click();
    await editor.fill(note);
    await save();
    await expect(findNote(note)).toBeVisible();
  }

  const management = page.getByTestId('management-notes-summary');
  await expect(management.getByText('Management File Notes', { exact: true })).toBeVisible();
  await expect(management.getByTestId('tooltip-icon-property-note-summary')).toBeVisible();
  for (const title of ['File Name', 'Note', 'Created date', 'Last updated by', 'Actions']) {
    await expect(management.getByRole('columnheader', { name: title, exact: true })).toBeVisible();
  }
  for (const sort of ['appCreateTimestamp', 'appLastUpdateUserid']) {
    await expect(management.getByTestId(`sort-column-${sort}`)).toBeVisible();
  }
  const edit = async () => {
    await findNote(newNotes[1]).getByTitle('View Note', { exact: true }).click();
    await expect(dialog.getByTitle('Note', { exact: true })).toHaveValue(newNotes[1]);
    await dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await expect(dialog.getByTestId('notes-created-date').locator('strong')).toHaveText(/\S/);
    await expect(dialog.getByTestId('notes-created-date')).toContainText('TRANPSP1');
    await expect(dialog.getByTestId('notes-updated-date')).toContainText('TRANPSP1');
    await editor.fill(replacement);
  };
  await edit();
  await discard();
  await expect(findNote(newNotes[1])).toBeVisible();
  await edit();
  await save();
  await findNote(replacement).getByTitle('Delete Note', { exact: true }).click();
  await expect(dialog).toContainText('Are you sure you want to delete this note?');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(findNote(replacement)).toHaveCount(0);

  const managementLink = management.locator('.tbody').getByRole('row').first().getByRole('link');
  const [managementFile] = await Promise.all([page.waitForEvent('popup'), managementLink.click()]);
  const propertyNotes = managementFile.getByTestId('property-notes-summary');
  const related = propertyNotes.locator('.tbody').getByRole('row').first();
  for (const index of [0, 1, 2, 3]) {
    await expect(related.getByRole('cell').nth(index)).toHaveText(/\S/);
  }
  await expect(related.getByTitle('View Note', { exact: true })).toBeVisible();
  const [linkedProperty] = await Promise.all([
    managementFile.waitForEvent('popup'),
    related.getByRole('link').click(),
  ]);
  await expect(linkedProperty.getByRole('tab', { name: 'Notes', exact: true })).toBeVisible();
});
