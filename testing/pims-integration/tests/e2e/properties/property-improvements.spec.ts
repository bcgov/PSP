import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  PropertyDetailsPage,
  propertyDetailsRow,
} from '../../../pages/properties/property-details.page';

interface Improvement {
  name: string;
  type: string;
  status: string;
  date: string;
  description: string;
}

// PropertiesImprovements rows 1–3 and 6.
const improvements: Improvement[] = [
  {
    name: 'Property Improvement 001',
    type: 'Commercial Building',
    status: 'Active',
    date: 'Dec 12, 2025',
    description: 'New Commercial Improvement',
  },
  {
    name: 'Property Improvement 002',
    type: 'Residential Tenancy Act',
    status: 'Active',
    date: 'Nov 11, 2025',
    description: 'New Residential Improvement',
  },
  {
    name: 'Property Improvement 003',
    type: 'Other',
    status: 'Archived',
    date: 'Oct 12, 2025',
    description: 'Other type of improvement',
  },
];
const updated: Improvement = {
  name: 'Property Improvement Edited',
  type: 'Residential Tenancy Act',
  status: 'Archived',
  date: 'Feb 2, 2026',
  description: 'Updating existing improvement',
};

test('adds three Property improvements and updates its second improvement', async ({ page }) => {
  test.setTimeout(120_000);
  const property = new PropertyDetailsPage(page);
  await property.openFromList(propertyDetailsRow.pid);
  await property.review();
  await page.getByRole('tab', { name: 'Improvements', exact: true }).click();

  const suffix = randomUUID().slice(0, 8);
  const add = page.getByRole('button', { name: 'Add Improvement', exact: true });
  const save = page.getByTestId('save-button');
  const record = (name: string) =>
    page.getByTestId(/^property-improvement-/).filter({
      has: page.getByText(`${name} ${suffix}`, { exact: true }),
    });
  const fill = async (data: Improvement) => {
    await page.locator('#input-name').fill(`${data.name} ${suffix}`);
    await page.locator('#input-improvementTypeCode').selectOption({ label: data.type });
    await page.locator('#input-improvementStatusCode').selectOption({ label: data.status });
    await page.locator('#datepicker-improvementDate').fill(data.date);
    await page.locator('#datepicker-improvementDate').press('Tab');
    await page.locator('#input-description').fill(data.description);
  };
  const expectRecord = async (data: Improvement) => {
    const details = record(data.name);
    const fields = {
      name: `${data.name} ${suffix}`,
      type: data.type,
      date: data.date,
      status: data.status,
      description: data.description,
    };
    for (const [field, value] of Object.entries(fields)) {
      await expect(details.locator(`[data-testid$="].${field}"]`)).toHaveText(value);
    }
  };
  for (const data of improvements) {
    await add.click();
    await fill(data);
    await save.click();
    await expectRecord(data);
  }
  await record(improvements[1].name).getByTitle('Edit Improvement', { exact: true }).click();
  await fill(updated);
  await save.click();
  await expectRecord(updated);
  await expect(record(improvements[1].name)).toHaveCount(0);
  await property.expectSaved();
});
