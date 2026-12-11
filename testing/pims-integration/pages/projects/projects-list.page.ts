import { expect, Page } from '@playwright/test';
import { ProjectData } from '../../data/projects/projects.data';

export class ProjectsListPage {
  readonly table = this.page.getByTestId('projectsTable');
  readonly rows = this.table.locator('.tbody').getByRole('row');
  readonly number = this.page.getByPlaceholder('Project number', { exact: true });
  readonly name = this.page.getByPlaceholder('Project name', { exact: true });
  readonly region = this.page.getByPlaceholder('Select Region(s)', { exact: true });
  readonly status = this.page.locator('#input-projectStatusCode');
  readonly search = this.page.locator('#search-button');
  readonly reset = this.page.getByTestId('reset-button');
  readonly pageSize = this.page.getByTestId('input-page-size');
  readonly next = this.page.getByRole('button', { name: 'Next page', exact: true });

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('/project/list');
  }

  async expectListed(data: ProjectData) {
    await this.goto();
    await this.status.selectOption({ label: 'All Status' });
    await this.name.fill(data.name);
    await this.search.click();
    const row = this.rows.filter({
      has: this.page.getByRole('link', { name: data.name, exact: true }),
    });
    await expect(row.getByRole('cell', { name: data.number, exact: true })).toBeVisible();
    return row;
  }

  async setPageSize(size: number) {
    await this.pageSize.click();
    await this.page.getByTitle(`menu-item-${size}`, { exact: true }).click();
    await expect(this.rows).toHaveCount(size);
  }

  async expectSortChangesFirstRow(column: string, index: number) {
    const sort = this.table.getByTestId(`sort-column-${column}`);
    const cell = this.rows.first().getByRole('cell').nth(index);
    await expect(cell).toBeVisible();
    const values: string[] = [];
    for (let direction = 0; direction < 2; direction++) {
      const [response] = await Promise.all([
        this.page.waitForResponse(
          (res) => res.ok() && new URL(res.url()).pathname.endsWith('/projects/search')
        ),
        sort.click(),
      ]);
      const result: { items: { description: string }[] } = await response.json();
      await expect(this.rows.first().getByRole('cell').nth(1)).toHaveText(
        result.items[0].description
      );
      values.push(await cell.innerText());
    }
    expect(values[0]).not.toBe(values[1]);
  }
}
