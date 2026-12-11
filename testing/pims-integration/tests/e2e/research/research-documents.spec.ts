import path from 'node:path';
import test, { expect } from '@playwright/test';
import { DocumentsListPage } from '../../../pages/documents/documents-list.page';
import { DocumentUploadModalPage } from '../../../pages/documents/document-upload-modal.page';
import { ResearchCreatePage } from '../../../pages/research/research-create.page';
import { ResearchViewFileDetails } from '../../../pages/research/research-view-file-details.page';
import {
  researchDocumentFile,
  researchDocuments,
} from '../../../fixtures/research-documents.fixtures';
import { expectResearchListEntry, researchName } from '../../../fixtures/research-workflow';

test('uploads, edits, filters and deletes research documents', async ({ page }) => {
  test.setTimeout(180_000);
  const name = researchName('Documents');
  await new ResearchCreatePage(page).create(name);
  await new ResearchViewFileDetails(page).navigateDocumentsTab();
  const documents = new DocumentsListPage(page, page.getByTestId('main-document-list'));
  const upload = new DocumentUploadModalPage(page);
  const dialog = page
    .getByRole('dialog')
    .filter({ hasText: /Add Document|View Document Information/ });
  const table = page.getByTestId('documentsTable');
  const rows = table.locator('.tbody .tr-wrapper');
  const filenames = researchDocuments.map((_, index) => `PSP-research-${index + 1}.txt`);
  const row = (filename: string) => rows.filter({ has: page.getByText(filename, { exact: true }) });
  const closeUpload = dialog.getByTestId('cancel-modal-button');
  const closeDetails = dialog.locator('.modal-close-btn svg');
  const confirm = dialog.getByTestId('ok-modal-button');

  for (const control of [
    documents.addDocumentButton,
    documents.refreshDocumentListButton,
    documents.documentTypesDropDownList,
    documents.documentStatusesDropDownList,
    documents.documentFileNameInput,
    documents.documentSearchButton,
    documents.documentSearchResetButton,
  ]) {
    await expect(control).toBeVisible();
  }

  await documents.addDocumentButtonClick();
  await expect(upload.supportedFileExtensions).toHaveText(
    'Supported file types include txt, pdf, docx, doc, xlsx, xls, html, odt, png, jpg, bmp, tif, tiff, jpeg, gif, shp, gml, kml, kmz, msg.'
  );
  await upload.uploadDocument(path.resolve(__dirname, '../../../fixtures/react-icon.svg'));
  await expect(dialog.getByTestId('document[0]-error')).toContainText('react-icon.svg');
  await expect(dialog.getByTestId('document[0]-error-message')).toHaveText(
    'File type not supported!'
  );
  await dialog.getByTitle('Delete document').click();
  await closeUpload.click();
  await closeUpload.click();
  await expect(dialog).toBeHidden();

  await documents.addDocumentButtonClick();
  await upload.documentInput.setInputFiles(researchDocumentFile('PSP-cancelled.txt'));
  await closeUpload.click();
  await expect(dialog).toContainText('Unsaved updates will be lost');
  await closeUpload.click();
  await expect(dialog).toBeHidden();
  await expect(row('PSP-cancelled.txt')).toHaveCount(0);

  await documents.addDocumentButtonClick();
  await upload.documentInput.setInputFiles(filenames.map(researchDocumentFile));
  for (const [index, document] of researchDocuments.entries()) {
    const metadata = dialog.getByTestId(`document[${index}]-metadata`);
    await metadata
      .locator('select[name$=".documentTypeId"]')
      .selectOption({ label: document.type });
    await metadata
      .locator('select[name$=".documentStatusCode"]')
      .selectOption({ label: document.status });
  }
  await confirm.click();
  await expect(dialog).toContainText(`${researchDocuments.length} files successfully uploaded`, {
    timeout: 45_000,
  });
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(rows).toHaveCount(researchDocuments.length, { timeout: 45_000 });

  const openDetails = async (filename: string) => {
    const documentRow = row(filename);
    const viewDetails = documentRow.getByTestId(/^document-view-button-/);
    const queueError = documentRow.getByRole('img', { name: /error/i });
    await expect(async () => {
      await documents.refreshDocumentListButton.click();
      await expect(viewDetails.or(queueError).first()).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 45_000 });
    await expect(queueError, `Document processing failed for ${filename}`).toHaveCount(0);
    await viewDetails.click();
  };
  const editDetails = async () => {
    await dialog.getByTitle('Edit document information').click();
    await expect(dialog.locator('#input-documentTypeId')).toBeVisible();
  };

  for (const [index, document] of researchDocuments.entries()) {
    const filename = filenames[index];
    await openDetails(filename);
    await editDetails();
    for (const [key, value] of Object.entries(document.metadata)) {
      await dialog.getByTestId(`metadata-input-${key}`).fill(value);
    }

    await dialog.getByRole('button', { name: 'Yes', exact: true }).click();

    //Verify Document Details View Modal:
    await openDetails(filename);
    await expect(dialog.locator('#input-documentTypeId')).toBeHidden();
    await expect(dialog).toContainText(document.type);
    await expect(dialog).toContainText(document.status);
    for (const value of Object.values(document.metadata)) {
      await expect(dialog).toContainText(value);
    }
    await closeDetails.click();
  }

  //Updating digital document
  const filename = filenames[0];
  const updatedType = 'Legal correspondence (ex: to AG/external lawyers)';
  const updatedDescription =
    'Updating an existing digital document with Legal correspondence (ex: to AG/external lawyers)';
  await openDetails(filename);
  await editDetails();
  await dialog.locator('#input-fileName').fill('Correspondence here.txt');
  await dialog.locator('#input-documentTypeId').selectOption({ label: updatedType });
  await dialog.getByRole('button', { name: 'No', exact: true }).click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'If you choose to cancel now' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(dialog).toContainText(researchDocuments[0].type);

  await editDetails();
  await dialog.locator('#input-documentTypeId').selectOption({ label: updatedType });
  await dialog.locator('#input-documentStatusCode').selectOption({ label: 'Amended' });
  await dialog.getByTestId('metadata-input-SHORT_DESCRIPTOR').fill(updatedDescription);
  await dialog.getByRole('button', { name: 'Yes', exact: true }).click();

  //Checking the updated changes:
  await openDetails(filename);
  await expect(dialog).toContainText(updatedType);
  await expect(dialog).toContainText('Amended');
  await expect(dialog).toContainText(updatedDescription);
  await closeDetails.click();

  for (const [size, count] of [
    [5, 5],
    [10, 9],
    [20, 9],
  ]) {
    await page.getByTestId('main-document-list').getByTestId('input-page-size').click();
    await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(rows).toHaveCount(count);
  }
  for (const [column, index] of [
    ['documentType', 0],
    ['fileName', 1],
    ['statusTypeCode', 3],
  ] as const) {
    const sort = table.getByTestId(`sort-column-${column}`);
    const cell = rows.first().getByRole('cell').nth(index);
    await sort.click();
    const first = await cell.innerText();
    await sort.click();
    await expect(cell).not.toHaveText(first);
  }
  await documents.documentTypesDropDownList.selectOption({ label: updatedType });
  await documents.documentSearchButton.click();
  await expect(rows).toHaveCount(1);
  await expect(row(filename)).toBeVisible();
  await documents.documentFileNameInput.fill('PSP');
  await documents.documentSearchButton.click();
  await expect(row(filename)).toBeVisible();
  await documents.documentStatusesDropDownList.selectOption({ label: 'Amended' });
  await documents.documentSearchButton.click();
  await expect(row(filename)).toBeVisible();

  await row(filename)
    .getByTestId(/^document-delete-button-/)
    .click();
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Delete a document' })
    .getByTestId('ok-modal-button')
    .click();
  await expect(row(filename)).toHaveCount(0);
  await expectResearchListEntry(page, name);
});
