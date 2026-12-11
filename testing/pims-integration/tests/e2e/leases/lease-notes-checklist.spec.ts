import { expect, test } from '@playwright/test';
import {
  leaseChecklist,
  leaseEditedNote,
  leaseNotes,
} from '../../../data/shared/file-notes-checklist.data';
import { exerciseChecklist } from '../../../pages/layout/checklist-workflow';
import { createWorkbookLease, expectLeaseListed } from '../../../pages/leases/lease-workflow';
import { FileNotesWorkflow } from '../../../pages/notes/file-notes-workflow';

test('saves and verifies the Lease checklist from workbook row 22', async ({ page }) => {
  const number = await createWorkbookLease(page, 'standard');
  await exerciseChecklist(page, leaseChecklist);
  await expect(page.getByTitle('Edit checklist', { exact: true })).toBeVisible();
  await expectLeaseListed(page, number);
});

test('creates, edits, paginates and deletes Lease notes from workbook row 19', async ({ page }) => {
  test.setTimeout(180_000);
  const number = await createWorkbookLease(page, 'notes');
  await new FileNotesWorkflow(page).exercise(leaseNotes, leaseEditedNote);
  await expectLeaseListed(page, number);
  await expect(
    page.getByTestId('leasesTable').getByRole('link', { name: number, exact: true })
  ).toBeVisible();
});
