import { expect, Page } from '@playwright/test';

export class PagedTable {
  readonly rows = this.table.locator('.tbody').getByRole('row');
  readonly size = this.page.getByTestId('input-page-size');
  readonly next = this.page.getByRole('button', { name: 'Next page', exact: true });
  constructor(
    private readonly page: Page,
    readonly table: ReturnType<Page['getByTestId']>
  ) {}

  async setSize(size: number) {
    await this.size.click();
    await this.page.getByTitle(`menu-item-${size}`, { exact: true }).click();
  }

  async expectColumns(headers: string[]) {
    for (const header of headers) {
      await expect(
        this.table.getByRole('columnheader', { name: header, exact: true })
      ).toBeVisible();
    }
  }

  async expectSortChangesFirstRow(column: string, index: number, endpoint: string) {
    const sort = this.table.getByTestId(`sort-column-${column}`);
    const first = this.rows.first().getByRole('cell').nth(index);
    await Promise.all([
      this.page.waitForResponse(
        (response) => response.ok() && new URL(response.url()).pathname.endsWith(endpoint)
      ),
      sort.click(),
    ]);
    await expect(first).toBeVisible();
    await expect(this.table.getByTitle('table-loading')).toBeHidden();
    const text = await first.innerText();
    await sort.click();
    await expect(first).not.toHaveText(text);
  }

  async expectNextPageChangesFirstRow(index: number) {
    const first = this.rows.first().getByRole('cell').nth(index);
    await expect(first).toHaveText(/\S/);
    const text = await first.innerText();
    await this.next.click();
    await expect(first).toHaveText(/\S/);
    await expect(first).not.toHaveText(text);
  }
}
