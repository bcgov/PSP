import { expect, Page } from '@playwright/test';
import { ContactKind } from '../../data/contacts/contacts.data';

export class ContactsListPage {
  readonly table = this.page.getByTestId('contactsTable');
  readonly rows = this.table.locator('.tbody').getByRole('row');
  readonly name = this.page.getByPlaceholder('Name', { exact: true });
  readonly city = this.page.getByPlaceholder('City', { exact: true });
  readonly search = this.page.getByTestId('contact-filter-search');
  readonly reset = this.page.getByTestId('reset-button');
  readonly pageSize = this.page.getByTestId('input-page-size');
  readonly next = this.page.getByRole('button', { name: 'Next page', exact: true });
  readonly noResults = this.table.getByText('No Contacts match the search criteria', {
    exact: true,
  });

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/contact/list');
  }

  async filter(kind: ContactKind, name: string, city = '') {
    await this.page
      .getByLabel(kind === 'Individual' ? 'Individuals' : 'Organizations', { exact: true })
      .check();
    await this.page
      .getByLabel(kind === 'Individual' ? 'Organizations' : 'Individuals', { exact: true })
      .uncheck();
    await this.page.getByLabel('PIMS users', { exact: true }).uncheck();
    await this.name.fill(name);
    await this.city.fill(city);
    await this.search.click();
  }

  async setPageSize(size: number) {
    await this.pageSize.click();
    await this.page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(this.rows).toHaveCount(size);
  }

  async expectSortChangesFirstRow(column: string, cell: number) {
    const sort = this.table.getByTestId(`sort-column-${column}`);
    const first = this.rows.first();
    const values: string[] = [];
    for (let direction = 0; direction < 2; direction++) {
      const [response] = await Promise.all([
        this.page.waitForResponse(
          (res) => res.ok() && new URL(res.url()).pathname.endsWith('/contacts/search')
        ),
        sort.click(),
      ]);
      const results: { items: { summary: string; [key: string]: unknown }[] } =
        await response.json();
      await expect(first.getByRole('cell').nth(2)).toHaveText(results.items[0].summary);
      await expect(first.getByRole('cell').nth(cell)).toHaveText(
        String(results.items[0][column] ?? '')
      );
      values.push(await first.getByRole('cell').nth(cell).innerText());
    }
    expect(values[0]).not.toBe(values[1]);
  }

  async expectContact(summary: string, columns: string[]) {
    const row = this.rows.first();
    await expect(row.getByRole('link', { name: summary, exact: true })).toBeVisible();
    for (const [index, value] of [summary, ...columns].entries()) {
      await expect(row.getByRole('cell').nth(index + 2)).toHaveText(value);
    }
    await expect(row.getByTitle('Edit Contact', { exact: true })).toBeVisible();
    await expect(row.getByTitle('View Contact', { exact: true })).toBeVisible();
  }
}
