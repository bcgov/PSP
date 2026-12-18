import { expect, Page } from '@playwright/test';

export async function exerciseChecklist(page: Page, values: string[]) {
  await page.getByRole('tab', { name: 'Checklist', exact: true }).click();
  const edit = page.getByTitle('Edit checklist', { exact: true });
  const panel = page.getByRole('tabpanel').filter({ visible: true });
  const rows = panel.locator('.form-section label');
  await expect(rows).toHaveCount(values.length);
  await edit.click();
  const controls = page.locator('select[name^="checklistSections"][name$=".statusType"]');
  await expect(controls).toHaveCount(values.length);
  for (const [index, status] of values.entries()) {
    await controls.nth(index).selectOption({ label: status });
    await expect(controls.nth(index).locator('option:checked')).toHaveText(status);
  }
  await page.getByTestId('save-button').click();
  await expect(edit).toBeVisible();
  await expect(panel.getByText(/This checklist was last updated/)).toBeVisible();
  for (const [index, status] of values.entries()) {
    await expect(rows.nth(index).locator('xpath=../following-sibling::div')).toContainText(status);
  }
}
