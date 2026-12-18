import { expect, Page } from '@playwright/test';
import { LeaseCreatePage } from './lease-create.page';

export async function createWorkbookLease(page: Page, variant: 'notes' | 'standard') {
  const form = new LeaseCreatePage(page);
  await form.goto();
  await form.leaseStatusDropDown.selectOption({ label: variant === 'notes' ? 'Draft' : 'Active' });
  await form.leaseAccountTypeDropDown.selectOption({
    label: variant === 'notes' ? 'Payable (MOTT as tenant)' : 'Payable (BCTFA as tenant)',
  });
  await form.leaseRegionTypeDropDown.selectOption({
    label: variant === 'notes' ? 'Southern Interior Region' : 'South Coast Region',
  });
  await form.leaseProgramTypeDropDown.selectOption({ label: 'Oil/Gas' });
  await form.leaseTypeTypeDropDown.selectOption({
    label: variant === 'notes' ? 'Letter of Intended Use' : 'Amending Agreement',
  });
  await form.leasePurposeTypeDropDown.fill('Encroachment');
  await page.locator('#multiselect-purposes').getByText('Encroachment', { exact: true }).click();
  if (variant === 'standard') {
    for (const [field, value] of [
      ['startDate', 'Feb 22, 2022'],
      ['expiryDate', 'Mar 22, 2024'],
    ]) {
      const input = page.locator(`#datepicker-${field}`);
      await input.fill(value);
      await input.press('Tab');
    }
  }
  const [saved] = await Promise.all([
    page.waitForResponse(
      (res) => res.request().method() === 'POST' && new URL(res.url()).pathname.endsWith('/leases')
    ),
    form.leaseSaveBtn.click(),
  ]);
  expect(saved.ok()).toBeTruthy();
  const record: { lFileNo: string; id: number } = await saved.json();
  await expect(page).toHaveURL(new RegExp(`/lease/${record.id}$`));
  return record.lFileNo;
}

export async function expectLeaseListed(page: Page, number: string) {
  await page.goto('/lease/list');
  await page
    .locator('#status-selector .chip')
    .filter({ hasText: 'Active' })
    .getByRole('img')
    .click();
  await page.locator('#input-searchBy').selectOption({ label: 'L-File #' });
  await page.getByPlaceholder('Enter an L-File number').fill(number);
  await page.locator('#search-button').click();
  await expect(
    page.getByTestId('leasesTable').getByRole('link', { name: number, exact: true })
  ).toBeVisible();
}
