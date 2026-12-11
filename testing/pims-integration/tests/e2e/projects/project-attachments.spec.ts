import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { projectRecord } from '../../../data/projects/projects.data';
import {
  projectDocuments,
  projectNotes,
  updatedProjectDocument,
  updatedProjectNote,
} from '../../../data/projects/project-attachments.data';
import { NotesListPage } from '../../../pages/notes/notes-list.page';
import { ManagementDocumentsPage } from '../../../pages/management/management-documents.page';
import { ProjectDetailsPage } from '../../../pages/projects/project-details.page';
import { ProjectsListPage } from '../../../pages/projects/projects-list.page';

test('creates, cancels, edits, paginates and deletes Project notes', async ({ page }) => {
  test.setTimeout(180_000);
  const project = projectRecord(7);
  const details = new ProjectDetailsPage(page);
  await details.goto();
  await details.expectCreateForm();
  await details.fill(project);
  await details.save();
  await details.expectDetails(project);

  const notes = new NotesListPage(page);
  await notes.navigateNotesTab();
  await expect(
    notes.noteListTable.getByRole('heading', { name: 'Notes', exact: true })
  ).toBeVisible();
  await expect(
    notes.noteListTable.getByText('No matching Notes found', { exact: true })
  ).toBeVisible();
  for (const column of [
    notes.noteListColumn,
    notes.noteListCreateDateColumn,
    notes.noteListUpdatedColumn,
    notes.noteListActionsColumn,
  ]) {
    await expect(column).toBeVisible();
  }
  const dialog = page.getByRole('dialog');
  const editor = dialog.getByTestId('note-field');
  const rows = notes.noteListTable.locator('.tbody').getByRole('row');
  const row = (note: string) =>
    rows.filter({ has: page.getByRole('cell', { name: note, exact: true }) });
  const discard = async () => {
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    const confirm = dialog.filter({ hasText: 'Do you want to proceed?' });
    await expect(confirm).toContainText('Confirm Changes');
    await expect(confirm).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await confirm.getByTestId('ok-modal-button').click();
    await expect(dialog).toBeHidden();
  };

  await notes.addNoteButton.click();
  await expect(dialog.getByText('Notes', { exact: true })).toBeVisible();
  await expect(dialog.getByText('Type a note:', { exact: true })).toBeVisible();
  await expect(editor).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
  await editor.fill(projectNotes[0]);
  await discard();
  await expect(row(projectNotes[0])).toHaveCount(0);
  for (const note of projectNotes) {
    await notes.addNoteButton.click();
    await editor.fill(note);
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(row(note)).toBeVisible();
  }

  const startEdit = async () => {
    await row(projectNotes[10]).getByTitle('View Note').click();
    await expect(dialog.getByTitle('Note', { exact: true })).toHaveValue(projectNotes[10]);
    await dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await expect(dialog.getByTestId('notes-created-date')).toContainText('TRANPSP1');
    await expect(dialog.getByTestId('notes-updated-date')).toContainText('TRANPSP1');
    await expect(dialog.getByTestId('notes-created-date').locator('strong')).toHaveText(/\S/);
    await expect(editor).toHaveValue(projectNotes[10]);
    await editor.fill(updatedProjectNote);
  };
  await startEdit();
  await discard();
  await expect(row(projectNotes[10])).toBeVisible();
  await startEdit();
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(row(updatedProjectNote)).toBeVisible();

  for (const size of [5, 10]) {
    await notes.noteListTable.getByTestId('input-page-size').click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(rows).toHaveCount(size);
  }
  await row(updatedProjectNote).getByTitle('Delete Note').click();
  await expect(dialog).toContainText('Delete Note');
  await expect(dialog).toContainText('Are you sure you want to delete this note?');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(row(updatedProjectNote)).toHaveCount(0);
  await new ProjectsListPage(page).expectListed(project);
});

test('uploads, edits, filters, sorts and deletes Project documents', async ({ page }) => {
  test.setTimeout(240_000);
  const project = projectRecord(6);
  const details = new ProjectDetailsPage(page);
  await details.goto();
  await details.expectCreateForm();
  await details.fill(project);
  await details.save();
  await details.expectDetails(project);
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();

  const documents = new ManagementDocumentsPage(page);
  await documents.expectListControls();
  const id = randomUUID().slice(0, 8);
  const files = projectDocuments.map((_, index) => `PSP-project-${id}-${index + 1}.txt`);
  await documents.uploadAll(files, projectDocuments);
  for (const [index, data] of projectDocuments.entries()) {
    await documents.open(files[index]);
    await documents.edit();
    await documents.fillMetadata(data);
    await documents.save();
    await documents.open(files[index]);
    await documents.expectDetails(data);
    await documents.close();
  }
  await documents.cancelStagedUpload();
  const target = files[0];
  await documents.open(target);
  await documents.edit();
  await documents.dialog.locator('#input-fileName').fill('Notty notes');
  await documents.dialog
    .locator('#input-documentTypeId')
    .selectOption({ label: updatedProjectDocument.type });
  await documents.dialog.getByRole('button', { name: 'No', exact: true }).click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Do you want to proceed?' })
    .getByTestId('ok-modal-button')
    .click();
  await documents.expectDetails(projectDocuments[0]);

  await documents.edit();
  await documents.dialog
    .locator('#input-documentTypeId')
    .selectOption({ label: updatedProjectDocument.type });
  await documents.dialog
    .locator('#input-documentStatusCode')
    .selectOption({ label: updatedProjectDocument.status });
  await documents.fillMetadata(updatedProjectDocument);
  await documents.save();
  await documents.open(target);
  await documents.expectDetails(updatedProjectDocument);
  await documents.close();
  for (const size of [5, 10, 20]) {
    await documents.pageSize.click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(documents.rows).toHaveCount(Math.min(files.length, size));
  }
  for (const [column, index] of [
    ['documentType', 0],
    ['fileName', 1],
    ['statusTypeCode', 3],
  ] as const) {
    const sort = documents.table.getByTestId(`sort-column-${column}`);
    const cell = documents.rows.first().getByRole('cell').nth(index);
    await sort.click();
    const first = await cell.innerText();
    await sort.click();
    await expect(cell).not.toHaveText(first);
  }

  await documents.list.documentTypesDropDownList.selectOption({
    label: updatedProjectDocument.type,
  });
  await documents.list.documentSearchButton.click();
  await expect(documents.row(target)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentFileNameInput.fill('PSP');
  await documents.list.documentSearchButton.click();
  await expect(documents.row(target)).toBeVisible();
  await documents.list.documentSearchResetButton.click();
  await documents.list.documentStatusesDropDownList.selectOption({
    label: updatedProjectDocument.status,
  });
  await documents.list.documentSearchButton.click();
  await expect(documents.row(target)).toBeVisible();

  await documents
    .row(target)
    .getByTestId(/^document-delete-button-/)
    .click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Delete a document' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(documents.row(target)).toHaveCount(0);
  await new ProjectsListPage(page).expectListed(project);
});
