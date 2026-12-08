import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  acquisitionDocuments,
  acquisitionDocumentUpdate,
} from '../../../fixtures/file-document-cases.data';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { AcquisitionListPage } from '../../../pages/acquisition/acquisition-list.page';
import { FileDocumentsWorkflow } from '../../../pages/documents/file-documents-workflow';

test('uploads and edits Acquisition File workbook documents', async ({ page }) => {
  test.setTimeout(300_000);
  const create = new AcquisitionCreatePage(page);
  const name = `Automated Acquisition File - Digital Documents ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await create.regionSelect.selectOption({ label: 'South Coast Region' });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new FileDocumentsWorkflow(page);
  await documents.expectListControls();
  const names = await documents.uploadAndVerify(acquisitionDocuments);
  await documents.editAndRemove(
    names[0],
    acquisitionDocuments[0],
    acquisitionDocumentUpdate,
    'Appraisals from Van'
  );
  await new AcquisitionListPage(page).goto();
  await page
    .getByPlaceholder('Acquisition file number or name or historical file number')
    .fill(name);
  await page.locator('#search-button').click();
  await expect(
    page.getByTestId('acquisitionFilesTable').getByRole('cell', { name, exact: true })
  ).toBeVisible();
});
