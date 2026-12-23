import { expect, Locator, Page } from '@playwright/test';
import { DocumentUploadModalPage, selectDocumentOption } from './document-upload-modal.page';
import { DocumentsListPage } from './documents-list.page';

export interface DocumentData {
  type: string;
  status: string;
  metadata: Record<string, string>;
}

export class FileDocumentsPage {
  readonly list: DocumentsListPage;
  readonly table: Locator;
  readonly rows: Locator;
  readonly pageSize: Locator;
  readonly dialog: Locator;
  readonly upload: DocumentUploadModalPage;
  readonly filenameInput: Locator;
  readonly typeSelect: Locator;
  readonly statusSelect: Locator;
  readonly editButton: Locator;
  readonly saveButton: Locator;
  readonly cancelEditButton: Locator;
  readonly closeButton: Locator;
  private readonly typeChangeWarning: Locator;
  private readonly metadataInputs: Locator;
  private originalType?: string;

  private readonly metadataLabels = new Map<string, string>();

  constructor(
    private readonly page: Page,
    section = page.getByTestId('main-document-list')
  ) {
    this.list = new DocumentsListPage(page, section);
    this.table = section.getByTestId('documentsTable');
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('cell') });
    this.pageSize = section.getByTestId('input-page-size');
    this.dialog = page
      .getByRole('dialog')
      .filter({ hasText: /Add Document|View Document Information/ });
    this.upload = new DocumentUploadModalPage(page);
    this.filenameInput = this.dialog.locator('#input-fileName');
    this.typeSelect = this.dialog.locator('#input-documentTypeId');
    this.statusSelect = this.dialog.locator('#input-documentStatusCode');
    this.editButton = this.dialog.getByTitle('Edit document information');
    this.saveButton = this.dialog.getByRole('button', { name: 'Yes', exact: true });
    this.cancelEditButton = this.dialog.getByRole('button', { name: 'No', exact: true });
    this.closeButton = this.dialog.locator('.modal-close-btn svg');
    this.typeChangeWarning = this.dialog.getByText(
      'Some associated metadata may be lost if the document type is changed.',
      { exact: true }
    );
    this.metadataInputs = this.dialog.getByTestId(/^metadata-input-/);
  }

  row(filename: string) {
    return this.rows.filter({ has: this.page.getByRole('cell', { name: filename, exact: true }) });
  }

  async expectListControls(options: { canUpload?: boolean; relationshipColumns?: string[] } = {}) {
    if (options.canUpload !== false) await expect(this.list.addDocumentButton).toBeVisible();
    for (const control of [
      this.list.refreshDocumentListButton,
      this.list.documentTypesDropDownList,
      this.list.documentStatusesDropDownList,
      this.list.documentFileNameInput,
      this.list.documentSearchButton,
      this.list.documentSearchResetButton,
    ]) {
      await expect(control).toBeVisible();
    }
    await this.expectColumns(this.table, options.relationshipColumns ?? []);
  }

  async expectColumns(table: Locator, relationshipColumns: string[]) {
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

  async uploadAll(filenames: string[], documents: DocumentData[]) {
    if (filenames.length !== documents.length)
      throw new Error('Upload names and metadata counts differ');
    await this.list.addDocumentButtonClick();
    await expect(this.upload.supportedFileExtensions).toContainText(
      'Supported file types include txt'
    );
    await this.upload.documentInput.setInputFiles(
      filenames.map((name) => ({
        name,
        mimeType: 'text/plain',
        buffer: Buffer.from(`Document test fixture: ${name}`),
      }))
    );
    for (const [index, document] of documents.entries()) {
      await this.upload.classify(filenames[index], document.type, document.status);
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
    await this.editButton.click();
    await expect(this.typeSelect).toBeVisible();
    this.originalType = await this.typeSelect.locator('option:checked').innerText();
  }

  async fillMetadata(data: DocumentData) {
    for (const [key, value] of Object.entries(data.metadata)) {
      const input = this.dialog.getByTestId('metadata-input-' + key);
      await input.fill(value);
      await expect(input).toHaveValue(value);
      const label = input
        .locator(
          'xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " row ")][1]'
        )
        .locator('label')
        .first();
      this.metadataLabels.set(key, (await label.innerText()).trim());
    }
  }

  async save() {
    await this.saveButton.click();
    await expect(this.dialog).toBeHidden();
  }

  async expectDetails(data: DocumentData) {
    // SectionField renders the label and value in adjacent columns, without a value ID.
    const field = (label: string) =>
      this.dialog
        .locator('label')
        .and(this.dialog.getByText(label, { exact: true }))
        .locator('xpath=../following-sibling::div');
    await expect(field('Document type:')).toHaveText(data.type);
    await expect(field('Status:')).toHaveText(data.status);
    for (const [key, value] of Object.entries(data.metadata)) {
      const label = this.metadataLabels.get(key);
      if (!label) throw new Error('Missing display label for metadata ' + key);
      await expect(field(label)).toHaveText(value);
    }
  }

  async close() {
    await this.closeButton.click();
    await expect(this.dialog).toBeHidden();
  }

  async cancelStagedUpload(filename: string) {
    await this.list.addDocumentButtonClick();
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
  async setClassification(type: string, status: string) {
    const currentType = await this.typeSelect.locator('option:checked').innerText();
    if (type !== currentType) {
      // Wait for the request sent by this change; an earlier one may still be in flight.
      const [metadataRequest] = await Promise.all([
        this.page.waitForRequest(
          (request) =>
            request.method() === 'GET' &&
            /\/documents\/storage\/types\/\d+\/metadata$/.test(new URL(request.url()).pathname)
        ),
        selectDocumentOption(this.typeSelect, type),
      ]);
      const metadata = await metadataRequest.response();
      if (!metadata) throw new Error('No metadata response for document type ' + type);
      expect(metadata.ok(), 'Document type metadata refresh succeeded').toBe(true);
      const result: {
        status: string;
        payload?: { results: { metadata_type?: { name?: string } }[] };
      } = await metadata.json();
      expect(result.status, 'Document metadata service status').toBe('Success');
      const expectedFields = (result.payload?.results ?? [])
        .map((entry) => 'metadata-input-' + (entry.metadata_type?.name ?? ''))
        .sort();
      if (type === this.originalType) {
        await expect(this.typeChangeWarning).toBeHidden();
      } else {
        await expect(this.typeChangeWarning).toBeVisible();
      }
      // A shared field can keep its previous displayed value across a type change.
      await expect
        .poll(
          () =>
            this.metadataInputs.evaluateAll((inputs) =>
              inputs.map((input) => input.getAttribute('data-testid')).sort()
            ),
          { message: 'Rendered metadata fields match the selected document type' }
        )
        .toEqual(expectedFields);
    }
    await selectDocumentOption(this.statusSelect, status);
  }

  async discardEdit() {
    await this.cancelEditButton.click();
    const confirmation = this.page
      .getByRole('dialog')
      .filter({ hasText: 'If you choose to cancel now' });
    await confirmation.getByTestId('ok-modal-button').click();
    await expect(this.typeSelect).toBeHidden();
  }

  async search(filters: { type?: string; status?: string; filename?: string }) {
    if (filters.type !== undefined)
      await selectDocumentOption(this.list.documentTypesDropDownList, filters.type);
    if (filters.status !== undefined)
      await selectDocumentOption(this.list.documentStatusesDropDownList, filters.status);
    if (filters.filename !== undefined) {
      await this.list.documentFileNameInput.fill(filters.filename);
      await expect(this.list.documentFileNameInput).toHaveValue(filters.filename);
    }
    await this.list.documentSearchButtonClick();
  }

  async delete(filename: string) {
    await this.row(filename)
      .getByTestId(/^document-delete-button-/)
      .click();
    const confirmation = this.page.getByRole('dialog').filter({ hasText: 'Delete a document' });
    await confirmation.getByTestId('ok-modal-button').click();
    await expect(this.row(filename)).toHaveCount(0);
  }
}
