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
    this.documentSearchButton = scope
      .getByTestId('search')
      .or(scope.getByTestId('document-file-search-button'));
    this.documentSearchResetButton = scope
      .getByTestId('reset-button')
      .or(scope.getByTestId('document-file-search-reset-button'));
  }

  async addDocumentButtonClick() {
    await this.addDocumentButton.click();
  }

  async refreshDocumentListClick() {
    await this.refreshDocumentListButton.click();
  }

  async documentSearchButtonClick() {
    await this.documentSearchButton.click();
  }

  async documentSearchResetButtonClick() {
    await this.documentSearchResetButton.click();
  }
}
