import { Page, Locator } from '@playwright/test';

export class DocumentsListPage {
  readonly page: Page;
  readonly addDocumentButton: Locator;
  readonly refreshDocumentListButton: Locator;
  readonly documentTypesDropDownList: Locator;
  readonly documentStatusesDropDownList: Locator;
  readonly documentFileNameInput: Locator;
  readonly documentSearchButton: Locator;
  readonly documentSearchResetButton: Locator;

  constructor(page: Page, scope: Page | Locator = page) {
    this.page = page;
    this.addDocumentButton = scope.getByTestId('add-document-btn');
    this.refreshDocumentListButton = scope.getByTestId('refresh-button');
    this.documentTypesDropDownList = scope.getByTestId('document-type');
    this.documentStatusesDropDownList = scope.getByTestId('document-status');
    this.documentFileNameInput = scope.getByTestId('document-filename');
    this.documentSearchButton = scope.getByRole('button', { name: 'search', exact: true });
    this.documentSearchResetButton = scope.getByRole('button', {
      name: 'reset-button',
      exact: true,
    });
  }

  async addDocumentButtonClick() {
    await this.addDocumentButton.click();
  }

  async refreshDocumentListClick() {
    this.refreshDocumentListButton.click();
  }

  async documentSearchButtonClick() {
    this.documentSearchButton.click();
  }

  async documentSearchResetButtonClick() {
    this.documentSearchResetButton.click();
  }
}
