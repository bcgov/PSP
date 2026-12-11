import { expect, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { projectRecord } from '../../../data/projects/projects.data';
import { ProjectDetailsPage } from '../../../pages/projects/project-details.page';
import { ProjectsListPage } from '../../../pages/projects/projects-list.page';

async function openProjectFromList(page: Page, data: ReturnType<typeof projectRecord>) {
  const row = await new ProjectsListPage(page).expectListed(data);
  const link = row.getByRole('link', { name: data.name, exact: true });
  await expect(link).toHaveAttribute('href', /\/mapview\/sidebar\/project\/\d+$/);
  const href = await link.getAttribute('href');
  await page.goto(href!);
}

for (const row of [1, 2, 3]) {
  test(`creates Project workbook row ${row}`, async ({ page }) => {
    test.setTimeout(150_000);
    const details = new ProjectDetailsPage(page);
    const data = projectRecord(row);
    await details.goto();
    await details.expectCreateForm();
    await details.fill(data);
    await details.save();
    await expect(page).toHaveURL(/\/mapview\/sidebar\/project\/\d+$/);
    await details.expectDetails(data);
    await new ProjectsListPage(page).expectListed(data);
  });
}

test('creates Project workbook row 8 with an existing product code override', async ({ page }) => {
  test.setTimeout(150_000);
  const details = new ProjectDetailsPage(page);
  const data = projectRecord(8);
  const owner = { ...projectRecord(6), products: data.products };
  await details.goto();
  await details.fill(owner);
  await details.save();
  await details.goto();
  await details.expectCreateForm();
  await details.fill(data);
  await details.save(true);
  await expect(page).toHaveURL(/\/mapview\/sidebar\/project\/\d+$/);
  await details.expectDetails(data);
  await new ProjectsListPage(page).expectListed(data);
});

test('edits project details, products and management team', async ({ page }) => {
  test.setTimeout(180_000);
  const suffix = randomUUID().slice(0, 8);
  const original = projectRecord(4, suffix);
  const update = projectRecord(5, suffix);
  const details = new ProjectDetailsPage(page);
  await details.goto();
  await details.expectCreateForm();
  await details.fill(original);
  await details.save();
  await expect(page).toHaveURL(/\/mapview\/sidebar\/project\/\d+$/);
  await details.expectDetails(original);
  await openProjectFromList(page, original);
  await details.edit(original.team.length);
  await details.fill(update, true);
  await details.save();
  const updated = {
    ...update,
    codes: original.codes,
    products: update.products.map((product, index) => ({
      ...product,
      code: original.products[index].code,
      name: original.products[index].name,
    })),
  };
  await details.expectDetails(updated);
  await new ProjectsListPage(page).expectListed(updated);
});

test('rejects a duplicate project', async ({ page }) => {
  const details = new ProjectDetailsPage(page);
  const data = projectRecord(2);
  await details.goto();
  await details.expectCreateForm();
  await details.fill(data);
  await details.save();
  await details.goto();
  await details.fill(data);
  await details.submit();
  await expect(page.getByRole('dialog')).toContainText('Project will not be duplicated.');
});

test('Projects list filters, contents, pagination and sorting', async ({ page }) => {
  test.setTimeout(120_000);
  const data = projectRecord(2);
  const details = new ProjectDetailsPage(page);
  await details.goto();
  await details.fill(data);
  await details.save();
  const list = new ProjectsListPage(page);
  await list.goto();
  await expect(page.getByRole('button', { name: 'Create Project', exact: true })).toBeVisible();
  for (const item of [
    list.number,
    list.name,
    list.region,
    list.status,
    list.search,
    list.reset,
    list.pageSize,
    list.next,
  ]) {
    await expect(item).toBeVisible();
  }
  for (const header of [
    'Project #',
    'Project name',
    'MOTT region',
    'Status',
    'Last updated by',
    'Updated date',
  ]) {
    await expect(list.table.getByRole('columnheader', { name: header, exact: true })).toBeVisible();
  }
  for (const size of [5, 10, 20, 50, 100]) {
    await list.setPageSize(size);
  }
  for (const [column, index] of [
    ['code', 0],
    ['description', 1],
    ['lastUpdatedBy', 2],
    ['lastUpdatedDate', 6],
  ] as const) {
    await list.expectSortChangesFirstRow(column, index);
  }
  await list.goto();
  const first = list.rows.first().getByRole('cell').nth(1);
  await expect(first).toHaveText(/\S/);
  const original = await first.innerText();
  await list.next.click();
  await expect(first).toHaveText(/\S/);
  await expect(first).not.toHaveText(original);

  await list.reset.click();
  await list.setPageSize(100);
  const regions = page.locator('#multiselect-regions .chip');
  await expect(regions.filter({ hasText: 'Northern Region' })).toBeVisible();
  for (const region of ['South Coast Region', 'Southern Interior Region']) {
    await regions.filter({ hasText: region }).getByRole('img').click();
  }
  await list.search.click();
  await expect(list.rows.first().getByRole('cell').nth(3)).toHaveText('Northern Region');
  await expect(list.rows).toHaveCount(100);
  await list.reset.click();
  await list.status.selectOption({ label: 'Planning (PL)' });
  await list.search.click();
  await expect(list.rows).toHaveCount(7);
  await list.reset.click();
  await list.number.fill(data.number);
  await list.status.selectOption({ label: 'All Status' });
  await list.search.click();
  await expect(list.rows).toHaveCount(1);
  for (const [index, value] of [
    [0, data.number],
    [1, data.name],
    [2, 'TRANPSP1'],
    [3, data.region],
    [4, data.status],
  ] as const) {
    await expect(list.rows.first().getByRole('cell').nth(index)).toHaveText(value);
  }
  const today = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
  await expect(list.rows.first().getByRole('cell').nth(6)).toHaveText(today);
});
