import { expect, Locator, Page } from '@playwright/test';
import { DocumentUploadModalPage } from '../documents/document-upload-modal.page';
import { DocumentsListPage } from '../documents/documents-list.page';
import { ManagementDocumentData } from '../../data/management/management-documents.data';

export class ManagementDocumentsPage {
  readonly list: DocumentsListPage;
  readonly table: Locator;
  readonly rows: Locator;
  readonly pageSize: Locator;
  readonly dialog: Locator;
  private readonly upload: DocumentUploadModalPage;

  constructor(private readonly page: Page) {
    const section = page.getByTestId('main-document-list');
    this.list = new DocumentsListPage(page, section);
    this.table = section.getByTestId('documentsTable');
    this.rows = this.table.locator('.tbody').getByRole('row');
    this.pageSize = section.getByTestId('input-page-size');
    this.dialog = page
      .getByRole('dialog')
      .filter({ hasText: /Add Document|View Document Information/ });
    this.upload = new DocumentUploadModalPage(page);
  }

  row(filename: string) {
    return this.rows.filter({ has: this.page.getByText(filename, { exact: true }) });
  }

  async expectListControls() {
    for (const control of [
      this.list.addDocumentButton,
      this.list.refreshDocumentListButton,
      this.list.documentTypesDropDownList,
      this.list.documentStatusesDropDownList,
      this.list.documentFileNameInput,
      this.list.documentSearchButton,
      this.list.documentSearchResetButton,
    ]) {
      await expect(control).toBeVisible();
    }
    await this.expectColumns(this.table, []);
  }

  async expectRelatedList(kind: 'file' | 'activity') {
    const section = this.page.getByTestId(
      kind === 'file' ? 'adhoc-properties-documents-list' : 'document-activity-list'
    );
    await expect(section.getByRole('heading', { name: /Related Documents/ })).toBeVisible();
    const list = new DocumentsListPage(this.page, section);
    for (const control of [
      list.refreshDocumentListButton,
      list.documentTypesDropDownList,
      list.documentStatusesDropDownList,
      list.documentFileNameInput,
      list.documentSearchButton,
      list.documentSearchResetButton,
    ]) {
      await expect(control).toBeVisible();
    }
    await this.expectColumns(
      section.getByTestId('documentsTable'),
      kind === 'file'
        ? ['Association', 'Association Type']
        : ['Relationship Id', 'Relationship Type']
    );
  }

  private async expectColumns(table: Locator, relationshipColumns: string[]) {
    for (const title of [
      ...relationshipColumns,
      'Document type',
      'Document name',
      'Uploaded',
      'Status',
      'Actions',
    ]) {
      await expect(table.getByRole('columnheader', { name: title, exact: true })).toBeVisible();
    }
    for (const column of ['documentType', 'fileName', 'appCreateTimestamp', 'statusTypeCode']) {
      await expect(table.getByTestId(`sort-column-${column}`)).toBeVisible();
    }
  }

  async uploadAll(filenames: string[], documents: ManagementDocumentData[]) {
    await this.list.addDocumentButtonClick();
    await expect(this.upload.supportedFileExtensions).toContainText(
      'Supported file types include txt'
    );
    await this.upload.documentInput.setInputFiles(
      filenames.map((name) => ({
        name,
        mimeType: 'text/plain',
        buffer: Buffer.from(`Management migration test fixture: ${name}`),
      }))
    );
    for (const [index, document] of documents.entries()) {
      const metadata = this.dialog.getByTestId(`document[${index}]-metadata`);
      await metadata
        .locator('select[name$=".documentTypeId"]')
        .selectOption({ label: document.type });
      await metadata
        .locator('select[name$=".documentStatusCode"]')
        .selectOption({ label: document.status });
    }
    await this.dialog.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(this.dialog).toContainText(`${documents.length} files successfully uploaded`, {
      timeout: 45_000,
    });
    await this.dialog.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(this.dialog).toBeHidden();
  }

  async open(filename: string) {
    const row = this.row(filename);
    const view = row.getByTestId(/^document-view-button-/);
    const queueError = row.getByRole('img', { name: /error/i });
    await expect(async () => {
      await this.list.refreshDocumentListButton.click();
      await expect(view.or(queueError).first()).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 45_000 });
    await expect(queueError, `Document processing failed for ${filename}`).toHaveCount(0);
    await view.click();
  }

  async edit() {
    await this.dialog.getByTitle('Edit document information').click();
    await expect(this.dialog.locator('#input-documentTypeId')).toBeVisible();
  }

  async fillMetadata(data: ManagementDocumentData) {
    for (const [key, value] of Object.entries(data.metadata)) {
      await this.dialog.getByTestId(`metadata-input-${key}`).fill(value);
    }
  }

  async save() {
    await this.dialog.getByRole('button', { name: 'Yes', exact: true }).click();
    await expect(this.dialog).toBeHidden();
  }

  async expectDetails(data: ManagementDocumentData) {
    const field = (label: string) =>
      this.dialog.getByText(label, { exact: true }).locator('xpath=../following-sibling::div');
    await expect(field('Document type:')).toHaveText(data.type);
    await expect(field('Status:')).toHaveText(data.status);
    for (const value of Object.values(data.metadata)) {
      await expect(this.dialog).toContainText(value);
    }
  }

  async close() {
    await this.dialog.locator('.modal-close-btn svg').click();
    await expect(this.dialog).toBeHidden();
  }

  async cancelStagedUpload() {
    await this.list.addDocumentButtonClick();
    const filename = 'PSP-management-cancelled.txt';
    await this.upload.documentInput.setInputFiles({
      name: filename,
      mimeType: 'text/plain',
      buffer: Buffer.from('Cancelled test fixture'),
    });
    const cancel = this.dialog.getByRole('button', { name: 'Cancel', exact: true });
    await cancel.click();
    await expect(this.dialog).toContainText('Unsaved updates will be lost');
    await cancel.click();
    await expect(this.dialog).toBeHidden();
    await expect(this.row(filename)).toHaveCount(0);
  }
}
