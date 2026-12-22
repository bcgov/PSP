import { Locator, Page } from '@playwright/test';

export async function selectContact(page: Page, button: Locator, name: string) {
  await button.click();
  const picker = page.getByRole('dialog').filter({ hasText: 'Select Contact' });
  await picker.getByPlaceholder('Name', { exact: true }).fill(name);
  await picker.getByTestId('contact-filter-search').click();
  await picker
    .getByRole('row')
    .filter({ has: page.getByText(name, { exact: true }) })
    .getByRole('radio')
    .check();
  await picker.getByRole('button', { name: 'Select', exact: true }).click();
  await picker.waitFor({ state: 'hidden' });
}
