import { expect, test } from '@playwright/test';
import { dispositionRecord } from '../../../fixtures/disposition.data';
import { DispositionPage } from '../../../pages/disposition/disposition.page';

const checklistStatuses = [
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Incomplete',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Incomplete',
  'Not applicable',
  'Complete',
  'Incomplete',
  'Not applicable',
  'Not applicable',
];

test('edits and persists the Disposition checklist', async ({ page }) => {
  const file = new DispositionPage(page);
  const data = dispositionRecord(7);
  await file.create(data);
  await page.getByRole('tab', { name: 'Checklist', exact: true }).click();
  await page.getByTitle('Edit checklist', { exact: true }).click();
  const items = page.locator('select[name^="checklistSections"][name$=".statusType"]');
  await expect(items).toHaveCount(checklistStatuses.length);
  for (const [index, status] of checklistStatuses.entries()) {
    await items.nth(index).selectOption({ label: status });
  }
  await file.save.click();
  await expect(page.getByTitle('Edit checklist', { exact: true })).toBeVisible();
  await expect(page.getByText(/This checklist was last updated/)).toBeVisible();
  await page.getByTitle('Edit checklist', { exact: true }).click();
  for (const [index, status] of checklistStatuses.entries()) {
    await expect(items.nth(index).locator('option:checked')).toHaveText(status);
  }
  await file.expectListed(data);
});
