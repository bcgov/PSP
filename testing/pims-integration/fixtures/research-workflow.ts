import { randomUUID } from 'node:crypto';
import { expect, Page } from '@playwright/test';
import { ResearchViewFileDetails } from '../pages/research/research-view-file-details.page';
import { ResearchListPage } from '../pages/research/research-list.page';
import { formatApiDate, generateFileName } from '../utils/utils';

export const researchUserId = process.env.USER_TRANPSP1_ID ?? 'TRANPSP1';

export function researchName(scenario: string) {
  return generateFileName(`Automated Research ${scenario} ${randomUUID().slice(0, 8)}`);
}

export async function expectResearchListEntry(
  page: Page,
  name: string,
  status = 'Active',
  regions = ''
) {
  const fileNumberField = new ResearchViewFileDetails(page).fieldValue('File #:');
  await expect(fileNumberField).toHaveText(/\S/);
  const fileNumber = (await fileNumberField.innerText()).trim();
  const list = new ResearchListPage(page);
  await list.goto();
  await list.searchByFileNumber(fileNumber);
  const row = list.researchTable.getByRole('row').filter({
    has: page.getByRole('link', { name: fileNumber, exact: true }),
  });
  await expect(row).toHaveCount(1);
  await expect(row.getByRole('cell').nth(1)).toHaveText(name);
  await expect(row.getByRole('cell').nth(2)).toHaveText(regions);
  const today = formatApiDate(new Date().toISOString());
  await expect(row.getByRole('cell').nth(4)).toHaveText(today);
  await expect(row.getByRole('cell').nth(6)).toHaveText(today);
  for (const index of [3, 5]) {
    await expect(row.getByRole('cell').nth(index)).toHaveText(researchUserId, { ignoreCase: true });
  }
  await expect(row.getByRole('cell').last()).toHaveText(status, { ignoreCase: true });
}
