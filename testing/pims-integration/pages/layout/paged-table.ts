import { expect, Locator, Page } from '@playwright/test';

export class PagedTable {
  readonly rows: Locator;
  readonly size: Locator;
  readonly next: Locator;

  constructor(
    private readonly page: Page,
    readonly table: Locator
  ) {
    this.rows = table.locator('.tbody').getByRole('row');
    this.size = page.getByTestId('input-page-size');
    this.next = page.getByRole('button', { name: 'Next page', exact: true });
  }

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

  async expectSortChangesFirstRow(column: string, index: number, endpoint?: string) {
    const sort = this.table.getByTestId(`sort-column-${column}`);
    const first = this.rows.first().getByRole('cell').nth(index);
    if (endpoint) {
      await Promise.all([
        this.page.waitForResponse(
          (response) => response.ok() && new URL(response.url()).pathname.endsWith(endpoint)
        ),
        sort.click(),
      ]);
    } else {
      const header = this.table.getByRole('columnheader').filter({
        has: this.page.getByTestId(`sort-column-${column}`),
      });
      const direction = async () =>
        (await header.getAttribute('class'))?.match(/\bsort-(asc|desc)\b/)?.[1];
      const previousDirection = await direction();
      await sort.click();
      await expect.poll(direction).not.toBe(previousDirection);
    }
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
