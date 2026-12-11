import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  acquisitionChecklist,
  acquisitionEditedNote,
  acquisitionNotes,
} from '../../../fixtures/file-notes-checklist.data';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { AcquisitionListPage } from '../../../pages/acquisition/acquisition-list.page';
import { exerciseChecklist } from '../../../pages/layout/checklist-workflow';
import { FileNotesWorkflow } from '../../../pages/notes/file-notes-workflow';
import { Page } from '@playwright/test';

async function create(page: Page, variant: 'Notes' | 'Checklist') {
  const form = new AcquisitionCreatePage(page);
  const name = `Automated Acquisition File - ${variant} ${randomUUID().slice(0, 8)}`;
  await form.goto();
  await form.setFileNameInput(name);
  await form.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await form.regionSelect.selectOption({ label: 'South Coast Region' });
  await form.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  return name;
}

test('saves and verifies the Acquisition File checklist from workbook row 7', async ({ page }) => {
  await create(page, 'Checklist');
  await exerciseChecklist(page, acquisitionChecklist);
  await expect(page.getByTitle('Edit checklist', { exact: true })).toBeVisible();
});

test('creates, edits, paginates and deletes Acquisition File notes from workbook row 9', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const name = await create(page, 'Notes');
  await new FileNotesWorkflow(page).exercise(acquisitionNotes, acquisitionEditedNote);
  await new AcquisitionListPage(page).goto();
  await page
    .getByPlaceholder('Acquisition file number or name or historical file number')
    .fill(name);
  await page.locator('#search-button').click();
  await expect(
    page.getByTestId('acquisitionFilesTable').getByRole('cell', { name, exact: true })
  ).toBeVisible();
});
