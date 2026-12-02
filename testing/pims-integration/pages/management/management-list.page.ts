import { expect, Locator, Page } from '@playwright/test';

export class ManagementListPage {
  readonly table: Locator;
  readonly rows: Locator;
  readonly fileSearch: Locator;
  readonly status: Locator;
  readonly search: Locator;
  readonly reset: Locator;
  readonly searchBy: Locator;
  readonly pageSize: Locator;

  constructor(
    private readonly page: Page,
    private readonly list: 'files' | 'activities'
  ) {
    this.table = page.getByTestId(
      list === 'files' ? 'managementFilesTable' : 'managementActivitiesTable'
    );
    this.rows = this.table.locator('.tbody').getByRole('row');
    this.fileSearch = page.getByPlaceholder('Management file number or name or reference number');
    this.status = page.locator('#input-managementFileStatusCode');
    this.search = page.locator('#search-button');
    this.reset = page.getByTestId('reset-button');
    this.searchBy = page.locator('#input-searchBy');
    this.pageSize = page.getByTestId('input-page-size');
  }

  async goto() {
    await this.page.goto(
      this.list === 'files' ? '/management/list' : '/management-activities/list'
    );
  }

  async setPageSize(size: number) {
    await this.pageSize.click();
    await this.page.getByTitle(`menu-item-${size}`, { exact: true }).click();
  }

  async searchByFile(value: string) {
    await this.fileSearch.fill(value);
    await this.search.click();
  }

  async openFile(fileNumber: string) {
    const link = this.rows.getByRole('link', { name: fileNumber, exact: true });
    await expect(link).toBeVisible();
    const href = await link.getAttribute('href');
    if (!href) {
      throw new Error(`The Management Files result for ${fileNumber} has no detail link.`);
    }
    await this.page.goto(href);
  }

  async expectSortChangesFirstRow(column: string, cellIndex: number) {
    const sort = this.table.getByTestId(`sort-column-${column}`);
    const firstRow = this.rows.first();
    const path =
      this.list === 'files' ? '/managementfiles/search' : '/management-activities/search';
    const values: string[] = [];
    for (let direction = 0; direction < 2; direction++) {
      const [response] = await Promise.all([
        this.page.waitForResponse((res) => res.ok() && new URL(res.url()).pathname.endsWith(path)),
        sort.click(),
      ]);
      const results: { items: { id: number; fileNumber?: string; description?: string }[] } =
        await response.json();
      const first = results.items[0];
      await expect(firstRow.getByRole('cell').first()).toHaveText(
        first.fileNumber ?? first.description ?? ''
      );
      values.push(await firstRow.getByRole('cell').nth(cellIndex).innerText());
    }
    expect(values[0]).not.toBe(values[1]);
  }

  async expectNextPageChangesFirstRow() {
    const row = this.rows.first().getByRole('cell').first();
    await expect(row).toHaveText(/\S/);
    const firstResult = await row.innerText();
    await this.page.getByRole('button', { name: 'Next page', exact: true }).click();
    await expect(row).not.toHaveText(firstResult);
  }

  async expectNoMatchesForCancelledFile() {
    await this.searchBy.selectOption({ label: 'PID' });
    await this.page.getByPlaceholder('Enter a PID').fill('003-549-551');
    await this.status.selectOption({ label: 'Cancelled' });
    await this.searchByFile('Management from Jonathan Doe');
    await expect(
      this.table.getByText('No matching results can be found. Try widening your search criteria.')
    ).toBeVisible();
  }
}
