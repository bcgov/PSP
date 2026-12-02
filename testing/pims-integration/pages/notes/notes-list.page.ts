import { Page, Locator } from '@playwright/test';

export class NotesListPage {
  readonly page: Page;
  readonly notesTabLink: Locator;
  readonly addNoteButton: Locator;

  readonly noteListTable: Locator;
  readonly noteListColumn: Locator;
  readonly noteListCreateDateColumn: Locator;
  readonly noteListUpdatedColumn: Locator;
  readonly noteListActionsColumn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.notesTabLink = page.locator("a[data-rb-event-key='notes']");
    this.addNoteButton = page.getByTestId('note-add-button');

    this.noteListTable = page.getByTestId('main-notes-section');
    const table = this.noteListTable.getByTestId('notesTable');
    this.noteListColumn = table.getByRole('columnheader', { name: 'Note', exact: true });
    this.noteListCreateDateColumn = table.getByRole('columnheader', {
      name: 'Created date',
      exact: true,
    });
    this.noteListUpdatedColumn = table.getByRole('columnheader', {
      name: 'Last updated by',
      exact: true,
    });
    this.noteListActionsColumn = table.getByRole('columnheader', { name: 'Actions', exact: true });
  }

  async navigateNotesTab() {
    await this.notesTabLink.click();
  }
}
