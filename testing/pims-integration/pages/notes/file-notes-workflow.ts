import { expect, Page } from '@playwright/test';
import { NotesListPage } from './notes-list.page';

export class FileNotesWorkflow {
  private readonly list: NotesListPage;
  private readonly dialog = this.page.getByRole('dialog');
  private readonly editor = this.dialog.getByTestId('note-field');

  constructor(private readonly page: Page) {
    this.list = new NotesListPage(page);
  }

  async exercise(notes: string[], replacement: string) {
    await this.list.navigateNotesTab();
    await expect(this.list.noteListTable.getByTestId('notes-header')).toBeVisible();
    await expect(
      this.list.noteListTable.getByText('No matching Notes found', { exact: true })
    ).toBeVisible();
    for (const control of [
      this.list.addNoteButton,
      this.list.noteListColumn,
      this.list.noteListCreateDateColumn,
      this.list.noteListUpdatedColumn,
    ]) {
      await expect(control).toBeVisible();
    }
    await this.list.addNoteButton.click();
    await expect(this.dialog.getByText('Notes', { exact: true })).toBeVisible();
    await expect(this.dialog.getByText('Type a note:', { exact: true })).toBeVisible();
    await expect(this.dialog.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
    await this.editor.fill(notes[0]);
    await this.discard();
    await expect(this.row(notes[0])).toHaveCount(0);
    for (const note of notes) {
      await this.list.addNoteButton.click();
      await this.editor.fill(note);
      await this.save();
      await expect(this.row(note)).toBeVisible();
    }
    const target = notes[notes.length - 2];
    await this.edit(target, replacement);
    await this.discard();
    await expect(this.row(target)).toBeVisible();
    await this.edit(target, replacement);
    await this.save();
    await expect(this.row(replacement)).toBeVisible();
    for (const size of [5, 10]) {
      await this.list.noteListTable.getByTestId('input-page-size').click();
      await this.page.getByTitle(`menu-item-${size}`, { exact: true }).click();
      await expect(this.list.noteListTable.locator('.tbody').getByRole('row')).toHaveCount(size);
    }
    await this.row(replacement).getByTitle('Delete Note', { exact: true }).click();
    await expect(this.dialog).toContainText('Delete Note');
    await expect(this.dialog).toContainText('Are you sure you want to delete this note?');
    await this.dialog.getByTestId('ok-modal-button').click();
    await expect(this.row(replacement)).toHaveCount(0);
  }

  private row(note: string) {
    return this.list.noteListTable
      .locator('.tbody')
      .getByRole('row')
      .filter({
        has: this.page.getByRole('cell', { name: note, exact: true }),
      });
  }

  private async discard() {
    await this.dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    const confirm = this.dialog.filter({ hasText: 'Confirm Changes' });
    await expect(confirm).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await expect(confirm).toContainText('Do you want to proceed?');
    await confirm.getByTestId('ok-modal-button').click();
    await expect(this.dialog).toBeHidden();
  }

  private async save() {
    await this.dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(this.dialog).toBeHidden();
  }

  private async edit(note: string, replacement: string) {
    await this.row(note).getByTitle('View Note', { exact: true }).click();
    await expect(this.dialog.getByTitle('Note', { exact: true })).toHaveValue(note);
    await this.dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await expect(this.editor).toHaveValue(note);
    for (const field of ['created', 'updated']) {
      await expect(this.dialog.getByTestId(`notes-${field}-label`)).toBeVisible();
      await expect(
        this.dialog.getByTestId(`notes-${field}-date`).locator('strong').first()
      ).toHaveText(/\S/);
      await expect(
        this.dialog.getByTestId(`notes-${field}-date`).getByTestId('tooltip-icon-userNameTooltip')
      ).toBeVisible();
    }
    await this.editor.fill(replacement);
  }
}
