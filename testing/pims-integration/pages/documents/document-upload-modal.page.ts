import { expect, Page, Locator } from '@playwright/test';

export class DocumentUploadModalPage {
  readonly page: Page;
  readonly documentUploadDropZone: Locator;
  readonly documentInput: Locator;
  readonly supportedFileExtensions: Locator;
  readonly cancelModalButton: Locator;
  readonly confirmOkModalButton: Locator;
  readonly documentModalCloseButton: Locator;
  readonly uploadHeaders: Locator;

  constructor(page: Page) {
    this.page = page;
    this.documentUploadDropZone = page.getByTestId('document-upload-drop-zone');
    this.supportedFileExtensions = page.getByTestId('supported-file-extensions');
    this.documentInput = page.getByTestId('upload-input');
    this.cancelModalButton = page.getByTestId('cancel-modal-button');
    this.confirmOkModalButton = page.getByTestId('ok-modal-button');
    const dialog = page.getByRole('dialog').filter({ hasText: 'Add Document' });
    this.documentModalCloseButton = dialog.locator('.modal-close-btn');
    this.uploadHeaders = dialog.getByTestId(/^document\[\d+\]-header$/);
  }

  async classify(filename: string, type: string, status: string) {
    // The application uses the same index in IDs for the header and metadata.
    const displayName = Array.from(filename);
    const renderedName =
      displayName.length > 50 ? displayName.slice(0, 47).join('') + '...' : filename;
    const header = this.uploadHeaders.filter({
      has: this.page.getByText(renderedName, { exact: true }),
    });
    await expect(header, 'Expected one staged upload for ' + filename).toHaveCount(1);
    const headerId = await header.getAttribute('data-testid');
    if (!headerId) throw new Error('Missing upload header ID for ' + filename);
    const metadata = this.page.getByTestId(headerId.replace(/-header$/, '-metadata'));
    await selectDocumentOption(metadata.locator('select[name$=".documentTypeId"]'), type);
    await selectDocumentOption(metadata.locator('select[name$=".documentStatusCode"]'), status);
  }

  async uploadDocument(fileName: string) {
    await this.documentInput.setInputFiles(fileName);
  }

  async getDocumentHeaderLabel(index: number = 0): Promise<string> {
    const documentHeaderWrapper = this.page.getByTestId(`document[${index}]-header`);
    const documentLabel = documentHeaderWrapper.locator(':nth-match(span, 1)');

    return await documentLabel.innerText();
  }

  async getDocumentHeaderFilename(index: number = 0): Promise<string> {
    const documentHeaderWrapper = this.page.getByTestId(`document[${index}]-header`);
    const filename = documentHeaderWrapper.locator(':nth-match(span, 2)');

    return await filename.innerText();
  }

  async getDocumentErrorLabel(index: number = 0): Promise<string> {
    const documentErrorLabel = this.page.getByTestId(`document[${index}]-error-message`);
    return await documentErrorLabel.innerText();
  }

  async getDocumentErrorFilename(index: number = 0): Promise<string> {
    const documentHeaderWrapper = this.page.getByTestId(`document[${index}]-error`);
    const filename = documentHeaderWrapper.locator(':nth-match(span, 2)');

    return await filename.innerText();
  }

  async getSupportedFileExtensionsText(): Promise<string> {
    return await this.supportedFileExtensions.innerText();
  }

  async documentCloseModalButtonClick() {
    await this.documentModalCloseButton.click();
  }

  async documentCancelModalButtonClick() {
    await this.cancelModalButton.click();
  }
}

export async function selectDocumentOption(control: Locator, label: string) {
  await expect(control.getByRole('option', { name: label, exact: true })).toBeAttached();
  await control.selectOption({ label });
  await expect(control.locator('option:checked')).toHaveText(label);
}
