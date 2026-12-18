import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { DocumentUploadModalPage } from '../../../pages/documents/document-upload-modal.page';
import { ManagementDocumentsPage } from '../../../pages/management/management-documents.page';

test('uploads, cancels and removes its own CDOGS General Letter template', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/admin/document_generation');
  await expect(
    page.getByRole('heading', { name: 'PIMS Document Template Management' })
  ).toBeVisible();
  await page.getByRole('combobox').selectOption({ label: 'General Letter' });
  const documents = new ManagementDocumentsPage(page);
  const upload = new DocumentUploadModalPage(page);
  await documents.expectListControls();

  const name = `PSP-CDOGS-${randomUUID().slice(0, 8)}`;
  const buffer = await readFile('../PIMS.Tests.Automation/TestDocuments/H120 Template.docx');
  const mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const filename = `${name}.docx`;
  await documents.list.addDocumentButton.click();
  await upload.documentInput.setInputFiles({ name: filename, mimeType, buffer });
  await documents.dialog.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(documents.dialog).toContainText('1 files successfully uploaded', {
    timeout: 45_000,
  });
  await documents.dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await documents.open(filename);
  await documents.close();

  const cancelled = `${name}-cancelled.docx`;
  await documents.list.addDocumentButton.click();
  await upload.documentInput.setInputFiles({ name: cancelled, mimeType, buffer });
  await upload.cancelModalButton.click();
  const confirm = page.getByRole('dialog').filter({ hasText: 'Do you want to proceed?' });
  await expect(confirm).toBeVisible();
  await confirm.getByTestId('ok-modal-button').click();
  await expect(documents.row(cancelled)).toHaveCount(0);

  await documents
    .row(filename)
    .getByTestId(/^document-delete-button-/)
    .click();
  const deletion = page.getByRole('dialog').filter({ hasText: 'Delete a document' });
  for (const message of [
    'You have chosen to delete this document.',
    'If the document is linked to other files or entities in PIMS it will still be accessible from there, however if this the only instance then the file will be removed from the document store completely.',
    'Do you wish to continue deleting this document?',
  ]) {
    await expect(deletion).toContainText(message);
  }
  await deletion.getByTestId('ok-modal-button').click();
  await expect(documents.row(filename)).toHaveCount(0);
  await documents.expectListControls();
});

test('reports that the H120 template is missing when generating an Acquisition requisition', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto('/admin/document_generation');
  await expect(
    page.getByRole('heading', { name: 'PIMS Document Template Management' })
  ).toBeVisible();
  await page.getByRole('combobox').selectOption({ label: 'Payment requisition (H120)' });
  const documents = new ManagementDocumentsPage(page);
  await expect(documents.table).toBeVisible();
  await expect(documents.table.getByTitle('table-loading')).toBeHidden();
  await expect(
    documents.rows,
    'The missing-template workflow requires an isolated environment without an H120 template'
  ).toHaveCount(0);

  const acquisition = new AcquisitionCreatePage(page);
  await acquisition.goto();
  await acquisition.setFileNameInput(
    `Automated Acquisition File - Details - H120 ${randomUUID().slice(0, 8)}`
  );
  await acquisition.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await acquisition.regionSelect.selectOption({ label: 'South Coast Region' });
  await acquisition.confirmButtonClick();
  await page.getByRole('tab', { name: 'Compensation', exact: true }).click();
  await page.getByRole('button', { name: 'Add Requisition', exact: true }).click();
  const requisitions = page.getByTestId('AcquisitionCompensationTable');
  await expect(requisitions.locator('.tbody').getByRole('row')).toHaveCount(1);
  await requisitions.getByTestId(/^compensation-view-/).click();
  await page.getByRole('button', { name: 'Generate H-120', exact: true }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'The requested document template was not found.' })
  ).toHaveText(
    'The requested document template was not found. This indicates that the PIMS administrator needs to add a template to the system for this document type. Please contact your system administrator, and ask them to add a template for this document type.'
  );
});
