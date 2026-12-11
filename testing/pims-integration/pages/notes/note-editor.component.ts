import { Locator, Page } from '@playwright/test';

export class NoteEditorComponent {
  readonly dialog: Locator;
  readonly editor: Locator;
  readonly viewedNote: Locator;
  readonly editButton: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly discardDialog: Locator;
  readonly deleteDialog: Locator;
  readonly confirmDiscardButton: Locator;
  readonly confirmDeleteButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
    this.editor = this.dialog.getByTestId('note-field');
    this.viewedNote = this.dialog.getByTitle('Note', { exact: true });
    this.editButton = this.dialog.getByRole('button', { name: 'edit', exact: true });
    this.saveButton = this.dialog.getByRole('button', { name: 'Save', exact: true });
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
    this.discardDialog = this.dialog.filter({
      has: page.getByText('Confirm Changes', { exact: true }),
    });
    this.deleteDialog = this.dialog.filter({
      has: page.getByText('Delete Note', { exact: true }),
    });
    this.confirmDiscardButton = this.discardDialog.getByTestId('ok-modal-button');
    this.confirmDeleteButton = this.deleteDialog.getByTestId('ok-modal-button');
  }

  async openNew(addNoteButton: Locator) {
    await addNoteButton.click();
    await this.editor.waitFor({ state: 'visible' });
  }

  async openNote(row: Locator) {
    await row.getByTitle('View Note', { exact: true }).click();
    await this.viewedNote.waitFor({ state: 'visible' });
  }

  async edit() {
    await this.editButton.click();
    await this.editor.waitFor({ state: 'visible' });
  }

  async save() {
    await this.saveButton.click();
    await this.editor.waitFor({ state: 'hidden' });
  }

  async confirmDiscard() {
    await this.confirmDiscardButton.click();
    await this.discardDialog.waitFor({ state: 'hidden' });
    await this.editor.waitFor({ state: 'hidden' });
  }

  async requestDelete(row: Locator) {
    await row.getByTitle('Delete Note', { exact: true }).click();
    await this.deleteDialog.waitFor({ state: 'visible' });
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
    await this.deleteDialog.waitFor({ state: 'hidden' });
  }
}
