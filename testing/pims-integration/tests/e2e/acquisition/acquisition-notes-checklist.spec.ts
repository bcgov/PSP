import {
  acquisitionChecklist,
  acquisitionEditedNote,
  acquisitionNotes,
} from '../../../data/shared/file-notes-checklist.data';
import { expect, test } from '../../../fixtures/acquisition.fixtures';
import { exerciseChecklist } from '../../../pages/layout/checklist-workflow';

test.describe('Acquisition checklist', () => {
  test.use({ acquisitionFileLabel: 'Checklist' });

  test('saves and verifies the Acquisition File checklist from workbook row 7', async ({
    acquisitionFile: _acquisitionFile,
    acquisitionSummaryPage,
    page,
  }) => {
    await exerciseChecklist(page, acquisitionChecklist);
    await expect(acquisitionSummaryPage.editChecklistButton).toBeVisible();
  });
});

test.describe('Acquisition notes', () => {
  test.use({ acquisitionFileLabel: 'Notes' });
  test.describe.configure({ timeout: 180_000 });

  test('creates, edits, paginates and deletes Acquisition File notes from workbook row 9', async ({
    acquisitionFile,
    acquisitionListPage,
    acquisitionNotesWorkflow,
  }) => {
    await acquisitionNotesWorkflow.exercise(acquisitionNotes, acquisitionEditedNote);
    await acquisitionListPage.goto();
    await acquisitionListPage.searchByName(acquisitionFile.fileName);
    await expect(acquisitionListPage.fileRow(acquisitionFile.fileName)).toBeVisible();
  });
});
