import { expect, test } from '@playwright/test';
import { leaseInsurance } from '../../../data/leases/lease-insurance.data';
import { createWorkbookLease, expectLeaseListed } from '../../../pages/leases/lease-workflow';

const money = (value: string) =>
  new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(Number(value));

test('saves seven Lease insurance policies and removes the last policy', async ({ page }) => {
  test.setTimeout(120_000);
  const number = await createWorkbookLease(page, 'standard');
  const tab = page.getByRole('tab', { name: 'Insurance', exact: true });
  const edit = page.locator('#edit-insurance-btn');
  const saving = page.getByRole('button', { name: 'Save', exact: true });
  const checkbox = (type: string) => page.getByRole('checkbox', { name: type, exact: true });
  const form = (type: string) =>
    page
      .getByTestId('insurance-form')
      .filter({ has: page.getByRole('heading', { name: type, exact: true }) });
  const policies = page.getByTestId('insurance-section').getByTestId('insurance-section');
  const expectPolicies = async (data: typeof leaseInsurance) => {
    await expect(
      page.getByRole('heading', { name: 'Required insurance', exact: true })
    ).toBeVisible();
    await expect(policies).toHaveCount(data.length);
    for (const coverage of data) {
      const section = policies.filter({
        has: page.getByRole('heading', { name: coverage.type, exact: true }),
      });
      for (const [label, value] of [
        ['Insurance in place', coverage.inPlace],
        ['Limit', money(coverage.limit)],
        ['Policy expiry date', coverage.expiry],
        ['Description of coverage', coverage.description],
        ...(coverage.other ? [['Other insurance type', coverage.other]] : []),
      ]) {
        await expect(
          section.getByText(`${label}:`, { exact: true }).locator('xpath=../following-sibling::div')
        ).toHaveText(value);
      }
    }
  };

  await tab.click();
  await edit.click();
  await expect(page.getByRole('heading', { name: 'Required Coverage', exact: true })).toBeVisible();
  await expect(page.getByText('Select coverage types:', { exact: true })).toBeVisible();
  for (const data of leaseInsurance) {
    await expect(checkbox(data.type)).toBeVisible();
    await checkbox(data.type).check();
    const policy = form(data.type);
    await policy
      .locator('[name$=".isInsuranceInPlaceSelect"]')
      .selectOption({ label: data.inPlace });
    await policy.locator('[name$=".coverageLimit"]').fill(data.limit);
    const expiry = policy.locator('[id^="datepicker-"][id$=".expiryDate"]');
    await expiry.fill(data.expiry);
    await expiry.press('Tab');
    await policy.getByTestId('insurance-form-description').fill(data.description);
    if (data.other) {
      await policy.locator('[name$=".otherInsuranceType"]').fill(data.other);
    }
  }
  await saving.click();
  await expectPolicies(leaseInsurance);
  await expectLeaseListed(page, number);
  await page.getByRole('link', { name: number, exact: true }).click();
  await tab.click();
  await edit.click();
  const last = leaseInsurance[leaseInsurance.length - 1];
  await expect(page.getByTestId('insurance-form').last()).toContainText(last.type);
  await checkbox(last.type).uncheck();
  await saving.click();
  await expectPolicies(leaseInsurance.slice(0, -1));
  await expectLeaseListed(page, number);
});
