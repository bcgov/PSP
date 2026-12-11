import { randomUUID } from 'node:crypto';
import {
  dispositionRecord,
  dispositionRows,
  dispositionTeam,
} from '../../../data/disposition/disposition.data';
import { expect, test } from '../../../fixtures/disposition.fixtures';

test('Disposition Files list controls, paging, sorting and filters', async ({
  dispositionPage: file,
}) => {
  test.setTimeout(120_000);
  await file.openList();
  await expect(file.listHeading).toBeVisible();
  for (const item of [
    file.listName,
    file.search,
    file.reset,
    file.table.next,
    file.table.size,
    file.listSearchBy,
    file.listTeamProfile,
    file.listTeamMember,
    file.listDispositionStatus,
    file.listDispositionType,
    file.listFileStatus,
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
  await file.listSearchBy.selectOption({ label: 'PID' });
  await file.listPid.fill('003-549-551');
  await file.listName.fill('Disposition Example File');
  await file.listFileStatus.selectOption({ label: 'Archived' });
  await file.listDispositionStatus.selectOption({ label: 'On Hold' });
  await file.search.click();
  await expect(file.table.rows).toHaveCount(0);

  await file.reset.click();
  const data = dispositionRows[2];
  await file.listName.fill(data.name);
  await file.listFileStatus.selectOption({ label: data.status });
  await file.listDispositionStatus.selectOption({ label: data.category });
  await file.listDispositionType.selectOption({ label: data.type });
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

test('creates a Disposition File from the map parcel after cancelling twice', async ({
  dispositionPage: file,
  dispositionPropertiesPage: properties,
  mapViewPage,
}) => {
  test.setTimeout(120_000);
  const data = dispositionRecord(12);
  await file.openCreateFromParcel(mapViewPage, data.parcel!);
  await file.cancelButton.click();
  await expect(file.input('fileName')).toBeHidden();
  await file.openCreateFromParcel(mapViewPage, data.parcel!);
  await file.fillMinimum(data);
  await file.cancelButton.click();
  await file.dialog.getByTestId('ok-modal-button').click();
  await expect(file.input('fileName')).toBeHidden();
  await file.openCreateFromParcel(mapViewPage, data.parcel!);
  await file.fillMinimum(data);
  await file.save.click();
  await expect(properties.propertyLink(0)).toContainText(data.parcel!);
  await file.edit();
  await file.fillDetails(data);
  await file.save.click();
  await file.expectDetails(data);
  await file.expectListed(data);
});

test.describe('Completion without a sale price', () => {
  test.use({ dispositionWorkbookRow: 14 });

  test('refuses to complete a Disposition File with no sale price', async ({
    dispositionFile: data,
    dispositionPage: file,
  }) => {
    await file.edit();
    await file.fillDetails(data);
    await file.save.click();
    await expect(file.dialog.getByText('Error', { exact: true })).toBeVisible();
    await expect(file.dialogMessage).toHaveText(
      'You have not added a Sales Price. Please add a Sales Price before completion.'
    );
  });
});

test('edits Disposition details, discards changes, and records status notes', async ({
  dispositionPage: file,
  notesListPage: notes,
}) => {
  test.setTimeout(150_000);
  const suffix = randomUUID().slice(0, 8);
  const original = dispositionRecord(2, suffix);
  const update = dispositionRecord(3, suffix);
  await file.create(original);
  await file.edit();
  for (const [field, message] of [
    ['fileName', 'Disposition file name must be at most 200 characters'],
    ['referenceNumber', 'Disposition reference number must be at most 200 characters'],
  ] as const) {
    await file.input(field).fill('A'.repeat(201));
    await file.input(field).press('Tab');
    await expect(file.validationMessage(message)).toBeVisible();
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
  await file.cancelButton.click();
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
