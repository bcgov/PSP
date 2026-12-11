import { expect, test } from '@playwright/test';
import { LeaseCreatePage } from '../../../pages/leases/lease-create.page';
import { LeaseDetailsPage } from '../../../pages/leases/lease-details.page';
import { MapViewPage } from '../../../pages/map-view.page';
import { PropertiesFileSelectionPage } from '../../../pages/properties/properties-file-selection.page';

test('creates a Lease from the PMBC parcel, verifies expiry and discards detail edits', async ({
  page,
}) => {
  test.setTimeout(120_000);
  // Leases row 33 and SearchProperties row 13.
  const pid = '015-861-970';
  const lease = new LeaseCreatePage(page);
  const props = new PropertiesFileSelectionPage(page);
  await new MapViewPage(page).openPmbcParcelAction(pid, 'Create Lease File');
  await expect(props.propertiesInFile).toHaveCount(1);

  const fill = async () => {
    await lease.leaseStatusDropDown.selectOption({ label: 'Draft' });
    await lease.leaseAccountTypeDropDown.selectOption({ label: 'Receivable' });
    await lease.leaseRegionTypeDropDown.selectOption({ label: 'Northern Region' });
    await lease.leaseProgramTypeDropDown.selectOption({ label: 'Rail Trails' });
    await lease.leaseTypeTypeDropDown.selectOption({ label: 'Indemnity letter' });
    for (const [field, value] of [
      ['startDate', 'May 18, 2023'],
      ['expiryDate', 'Mar 22, 2024'],
    ]) {
      const date = page.locator(`#datepicker-${field}`);
      await date.fill(value);
      await date.press('Tab');
    }
    const purpose = page.locator('#multiselect-purposes');
    for (let count = await purpose.locator('.chip').count(); count > 0; count--) {
      await purpose.locator('.chip').first().getByRole('img').click();
    }
    await lease.leasePurposeTypeDropDown.fill('BC Transit');
    await purpose.getByText('BC Transit', { exact: true }).click();
  };

  await fill();
  const [saved] = await Promise.all([
    page.waitForResponse(
      (res) => res.request().method() === 'POST' && new URL(res.url()).pathname.endsWith('/leases')
    ),
    lease.leaseSaveBtn.click(),
  ]);
  expect(saved.ok()).toBeTruthy();
  const file: { lFileNo: string; id: number } = await saved.json();
  await expect(page).toHaveURL(new RegExp(`/lease/${file.id}$`));
  await expect(page.getByTestId('menu-item-property-0')).toContainText(pid);
  for (const label of [
    'Lease/Licence #:',
    'Property:',
    'Tenant:',
    'Commencement:',
    'Expiry:',
    'Historical file #:',
  ]) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByText(file.lFileNo, { exact: true }).first()).toBeVisible();
  await expect(page.getByText('May 18, 2023', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Mar 22, 2024', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Expired', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('DRAFT', { exact: true }).first()).toBeVisible();
  for (const audit of ['Created:', 'Updated:']) {
    await expect(page.getByText(audit, { exact: true }).locator('..')).toContainText('TRANPSP1');
  }

  const detail = new LeaseDetailsPage(page);
  await detail.leaseEditBtn.click();
  await fill();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(detail.leaseEditBtn).toBeVisible();
  await page.goto('/lease/list');
  await page
    .locator('#status-selector .chip')
    .filter({ hasText: 'Active' })
    .getByRole('img')
    .click();
  await page.locator('#input-searchBy').selectOption({ label: 'L-File #' });
  await page.getByPlaceholder('Enter an L-File number').fill(file.lFileNo);
  await page.locator('#search-button').click();
  await expect(
    page.getByTestId('leasesTable').getByRole('link', { name: file.lFileNo, exact: true })
  ).toBeVisible();
});
