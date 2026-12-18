import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  dispositionRecord,
  dispositionRows,
  dispositionTeam,
} from '../../../fixtures/disposition.data';
import { DispositionPage } from '../../../pages/disposition/disposition.page';
import { MapViewPage } from '../../../pages/map-view.page';
import { NotesListPage } from '../../../pages/notes/notes-list.page';

test('Disposition Files list controls, paging, sorting and filters', async ({ page }) => {
  test.setTimeout(120_000);
  const file = new DispositionPage(page);
  await page.goto('/disposition/list');
  await expect(page.getByRole('heading', { name: /Disposition Files/ })).toBeVisible();
  for (const item of [
    file.listName,
    file.search,
    file.reset,
    file.table.next,
    file.table.size,
    page.locator('#input-searchBy'),
    page.locator('#input-dispositionTeamMemberProfileTypeCode'),
    page.getByRole('combobox', { name: 'Team Member' }),
    page.locator('#input-dispositionStatusCode'),
    page.locator('#input-dispositionTypeCode'),
    page.locator('#input-dispositionFileStatusCode'),
  ]) {
    await expect(item).toBeVisible();
  }
  await file.table.expectColumns([
    'Disposition file #',
    'Reference #',
    'Disposition file name',
    'Disposition type',
    'MOTT region',
    'Team members',
    'Civic address / PID / PIN',
    'Disposition status',
    'Status',
  ]);
  for (const size of [5, 10, 20]) {
    await file.table.setSize(size);
    await expect(file.table.rows).toHaveCount(size);
  }
  for (const size of [50, 100]) {
    await file.table.setSize(size);
    await expect(file.table.rows.nth(35)).toBeVisible();
  }
  for (const [column, index] of [
    ['fileNumber', 0],
    ['fileReference', 1],
    ['fileName', 2],
    ['dispositionTypeCode', 3],
    ['dispositionStatusTypeCode', 7],
    ['dispositionFileStatusTypeCode', 8],
  ] as const) {
    await file.table.expectSortChangesFirstRow(column, index, '/dispositionfiles/search');
  }
  await file.reset.click();
  await file.table.expectNextPageChangesFirstRow(0);

  await file.reset.click();
  await page.locator('#input-searchBy').selectOption({ label: 'PID' });
  await page.getByPlaceholder('Enter a PID').fill('003-549-551');
  await file.listName.fill('Disposition Example File');
  await page.locator('#input-dispositionFileStatusCode').selectOption({ label: 'Archived' });
  await page.locator('#input-dispositionStatusCode').selectOption({ label: 'On Hold' });
  await file.search.click();
  await expect(file.table.rows).toHaveCount(0);

  await file.reset.click();
  const data = dispositionRows[2];
  await file.listName.fill(data.name);
  await page.locator('#input-dispositionFileStatusCode').selectOption({ label: data.status });
  await page.locator('#input-dispositionStatusCode').selectOption({ label: data.category });
  await page.locator('#input-dispositionTypeCode').selectOption({ label: data.type });
  await file.search.click();
  const row = file.table.rows.first();
  for (const [index, value] of [
    [1, data.reference!],
    [2, data.name],
    [3, data.type],
    [4, data.region],
    [7, data.category],
    [8, data.status],
  ] as const) {
    await expect(row.getByRole('cell').nth(index)).toHaveText(value);
  }
});

test('creates a Disposition File from the map parcel after cancelling twice', async ({ page }) => {
  test.setTimeout(120_000);
  const data = dispositionRecord(12);
  const map = new MapViewPage(page);
  const file = new DispositionPage(page);
  const openFromParcel = async () => {
    await map.goto();
    await map.searchPropertiesPanelToggle();
    await map.searchPropertiesPanel.locator('#input-searchBy').selectOption({ label: 'PID' });
    await map.searchPropertiesPanel.locator('#input-pid').fill(data.parcel!);
    await map.searchPropertiesPanel.locator('#search-button').click();
    const row = map.searchPropertiesPanel
      .getByTestId('pmbc-search-results-section')
      .getByTestId('search-property-0');
    await row.hover();
    await row.getByRole('button', { name: 'More options', exact: true }).click();
    await row.getByRole('button', { name: /Create Disposition/ }).click();
    await file.expectCreateForm();
  };
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
  await openFromParcel();
  await cancel.click();
  await expect(file.input('fileName')).toBeHidden();
  await openFromParcel();
  await file.fillMinimum(data);
  await cancel.click();
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(file.input('fileName')).toBeHidden();
  await openFromParcel();
  await file.fillMinimum(data);
  await file.save.click();
  await expect(page.getByTestId('menu-item-property-0')).toContainText(data.parcel!);
  await file.edit();
  await file.fillDetails(data);
  await file.save.click();
  await file.expectDetails(data);
  await file.expectListed(data);
});

test('refuses to complete a Disposition File with no sale price', async ({ page }) => {
  const data = dispositionRecord(14);
  const file = new DispositionPage(page);
  await file.create(data);
  await file.edit();
  await file.fillDetails(data);
  await file.save.click();
  await expect(file.dialog.getByText('Error', { exact: true })).toBeVisible();
  await expect(file.dialog.locator('.modal-body')).toHaveText(
    'You have not added a Sales Price. Please add a Sales Price before completion.'
  );
});

test('edits Disposition details, discards changes, and records status notes', async ({ page }) => {
  test.setTimeout(150_000);
  const suffix = randomUUID().slice(0, 8);
  const original = dispositionRecord(2, suffix);
  const update = dispositionRecord(3, suffix);
  const file = new DispositionPage(page);
  const notes = new NotesListPage(page);
  await file.create(original);
  await file.edit();
  for (const [field, message] of [
    ['fileName', 'Disposition file name must be at most 200 characters'],
    ['referenceNumber', 'Disposition reference number must be at most 200 characters'],
  ] as const) {
    await file.input(field).fill('A'.repeat(201));
    await file.input(field).press('Tab');
    await expect(page.getByText(message, { exact: true })).toBeVisible();
    await file.input(field).fill(field === 'fileName' ? original.name : original.reference!);
  }
  await file.fillDetails(original);
  await file.fillTeam(dispositionTeam.slice(0, 7));
  await file.save.click();
  await file.expectDetails(original);
  await file.expectTeam(dispositionTeam.slice(0, 7));
  await notes.navigateNotesTab();
  await expect(
    notes.noteListTable.getByText('Disposition File status changed from Active to Hold', {
      exact: true,
    })
  ).toBeVisible();

  await file.edit();
  await file.fillDetails(update);
  await file.fillTeam(dispositionTeam.slice(7), 7);
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await file.dialog.getByTestId('ok-modal-button').click();
  await file.expectDetails(original);

  await file.edit();
  await file.fillDetails(update);
  await file.fillTeam(dispositionTeam.slice(7), 7);
  await file.save.click();
  const archive = file.dialog.filter({ hasText: 'Confirm status change' });
  await expect(archive).toContainText(
    'If you save it, only the administrator can turn it back on. You will still see it in the management table.'
  );
  await expect(archive).toContainText('Do you want to acknowledge and proceed?');
  await archive.getByTestId('ok-modal-button').click();
  const region = file.dialog.filter({
    hasText:
      "The Ministry region has been changed, this will result in a change to the file's prefix.",
  });
  await expect(region).toBeVisible();
  await region.getByTestId('ok-modal-button').click();
  await file.expectDetails(update);
  await file.expectTeam(dispositionTeam.slice(7));
  await notes.navigateNotesTab();
  await expect(
    notes.noteListTable.getByText('Disposition File status changed from Hold to Archived', {
      exact: true,
    })
  ).toBeVisible();
  await file.expectListed(update);
});
