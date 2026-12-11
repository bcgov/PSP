import { expect, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { ManagementDocumentData } from '../../data/management/management-documents.data';
import { ManagementDocumentsPage } from '../management/management-documents.page';

export class FileDocumentsWorkflow extends ManagementDocumentsPage {
  constructor(protected readonly workflowPage: Page) {
    super(workflowPage);
  }

  async uploadAndVerify(data: ManagementDocumentData[]) {
    const id = randomUUID().slice(0, 8);
    const names = data.map((_, i) => `PSP-migration-${id}-${i + 1}.txt`);
    for (let offset = 0; offset < data.length; offset += 10) {
      await this.uploadAll(names.slice(offset, offset + 10), data.slice(offset, offset + 10));
    }
    if (data.length > 10) {
      await this.pageSize.click();
      await this.workflowPage.getByTitle('menu-item-20', { exact: true }).click();
    }
    for (const [index, document] of data.entries()) {
      await this.open(names[index]);
      await this.edit();
      for (const key of Object.keys(document.metadata)) {
        await expect(this.dialog.getByTestId(`metadata-input-${key}`)).toBeVisible();
      }
      await this.fillMetadata(document);
      await this.save();
      await this.open(names[index]);
      await this.expectDetails(document);
      await this.close();
    }
    return names;
  }

  async editAndRemove(
    name: string,
    original: ManagementDocumentData,
    updated: ManagementDocumentData,
    discardedName?: string
  ) {
    await this.cancelStagedUpload();
    await this.open(name);
    await this.edit();
    if (discardedName) {
      await this.dialog.locator('#input-fileName').fill(discardedName);
    }
    await this.dialog.locator('#input-documentTypeId').selectOption({ label: updated.type });
    await this.dialog.getByRole('button', { name: 'No', exact: true }).click();
    await this.workflowPage
      .getByRole('dialog')
      .filter({ hasText: 'Do you want to proceed?' })
      .getByTestId('ok-modal-button')
      .click();
    await this.expectDetails(original);
    await this.edit();
    await this.dialog.locator('#input-documentTypeId').selectOption({ label: updated.type });
    await this.dialog.locator('#input-documentStatusCode').selectOption({ label: updated.status });
    await this.fillMetadata(updated);
    await this.save();
    await this.open(name);
    await this.expectDetails(updated);
    await this.close();

    for (const size of [5, 10, 20]) {
      await this.pageSize.click();
      await this.workflowPage.getByTitle(`menu-item-${size}`, { exact: true }).click();
      await expect(this.pageSize).toHaveValue(String(size));
      if (size === 5) {
        await expect(this.rows).toHaveCount(5);
      } else {
        await expect.poll(() => this.rows.count()).toBeLessThanOrEqual(size);
      }
    }
    for (const [column, index] of [
      ['documentType', 0],
      ['fileName', 1],
      ['statusTypeCode', 3],
    ] as const) {
      const sort = this.table.getByTestId(`sort-column-${column}`);
      const cell = this.rows.first().getByRole('cell').nth(index);
      await sort.click();
      await expect(cell).toBeVisible();
      const first = await cell.innerText();
      await sort.click();
      await expect(cell).not.toHaveText(first);
    }
    await this.list.documentSearchResetButton.click();
    await this.list.documentTypesDropDownList.selectOption({ label: updated.type });
    await this.list.documentSearchButton.click();
    await expect(this.row(name)).toBeVisible();
    await this.list.documentSearchResetButton.click();
    await this.list.documentFileNameInput.fill('PSP');
    await this.list.documentSearchButton.click();
    await expect(this.row(name)).toBeVisible();
    await this.list.documentSearchResetButton.click();
    await this.list.documentStatusesDropDownList.selectOption({ label: updated.status });
    await this.list.documentSearchButton.click();
    await expect(this.row(name)).toBeVisible();
    await this.row(name)
      .getByTestId(/^document-delete-button-/)
      .click();
    await this.workflowPage
      .getByRole('dialog')
      .filter({ hasText: 'Delete a document' })
      .getByTestId('ok-modal-button')
      .click();
    await expect(this.row(name)).toHaveCount(0);
  }
}
