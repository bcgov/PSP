import { expect, Page } from '@playwright/test';
import { FileDocumentsWorkflow } from './file-documents-workflow';
import { DocumentsListPage } from './documents-list.page';
import { PagedTable } from '../layout/paged-table';

export class PropertyDocumentsPage extends FileDocumentsWorkflow {
  constructor(private readonly propertyPage: Page) {
    super(propertyPage);
  }

  async expectPropertyLists() {
    await expect(this.propertyPage.getByText('Property Documents', { exact: true })).toBeVisible();
    await this.expectListControls();
    const related = this.propertyPage.getByTestId('pims-files-document-list');
    await expect(related.getByText('PIMS Files Documents', { exact: true })).toBeVisible();
    const controls = new DocumentsListPage(this.propertyPage, related);
    for (const item of [
      controls.refreshDocumentListButton,
      controls.documentTypesDropDownList,
      controls.documentStatusesDropDownList,
      controls.documentFileNameInput,
      controls.documentSearchButton,
      controls.documentSearchResetButton,
    ]) {
      await expect(item).toBeVisible();
    }
    const table = new PagedTable(this.propertyPage, related.getByTestId('documentsTable'));
    await table.expectColumns([
      'File',
      'File type',
      'Document type',
      'Document name',
      'Uploaded',
      'Status',
      'Actions',
    ]);
    for (const sort of [
      'parentName',
      'relationshipType',
      'documentType',
      'fileName',
      'appCreateTimestamp',
      'statusTypeCode',
    ]) {
      await expect(table.table.getByTestId(`sort-column-${sort}`)).toBeVisible();
    }
  }
}
