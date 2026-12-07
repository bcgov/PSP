import { expect, Page, test } from '@playwright/test';
import { LeaseCreatePage } from '../../../pages/leases/lease-create.page';
import { LeaseDetailsPage } from '../../../pages/leases/lease-details.page';
import { MapViewPage } from '../../../pages/map-view.page';
import { PropertiesFileSelectionPage } from '../../../pages/properties/properties-file-selection.page';
import { PropertyDetailsPage } from '../../../pages/properties/property-details.page';

interface LeaseCase {
  row: number;
  status: string;
  start: string;
  expiry?: string;
  reason?: string;
  termination?: string;
  active: 'Yes' | 'No';
}

// Leases rows 10–17, each originally linked to SearchProperties row 33.
const cases: LeaseCase[] = [
  { row: 10, status: 'Draft', start: 'Apr 2, 2025', active: 'No' },
  { row: 11, status: 'Archived', start: 'Apr 2, 2025', active: 'No' },
  {
    row: 12,
    status: 'Cancelled',
    start: 'Apr 2, 2025',
    reason: 'Testing Active lease status from Property Management',
    active: 'No',
  },
  { row: 13, status: 'Duplicate', start: 'Apr 2, 2025', active: 'No' },
  { row: 14, status: 'Hold', start: 'Apr 2, 2025', active: 'No' },
  {
    row: 15,
    status: 'Terminated',
    start: 'Apr 2, 2025',
    termination: 'Apr 3, 2025',
    reason: 'Testing Active lease status from Property Management',
    active: 'No',
  },
  { row: 16, status: 'Active', start: 'Apr 2, 2016', expiry: 'Apr 2, 2025', active: 'No' },
  { row: 17, status: 'Active', start: 'Apr 2, 2025', expiry: 'Apr 2, 2099', active: 'Yes' },
];

function testParcel(row: number) {
  const pids = (process.env.PIMS_PROPERTY_LEASE_TEST_PIDS ?? '')
    .split(',')
    .map((value) => value.trim());
  if (
    pids.length !== cases.length ||
    new Set(pids).size !== cases.length ||
    pids.some((pid) => pid === '009-670-301' || !/^\d{3}-\d{3}-\d{3}$/.test(pid))
  ) {
    throw new Error(
      'PIMS_PROPERTY_LEASE_TEST_PIDS must list eight distinct test-owned parcels in workbook row order, without existing active leases.'
    );
  }
  return pids[row - cases[0].row];
}

async function date(page: Page, field: string, value: string) {
  const input = page.locator(`#datepicker-${field}`);
  await input.fill(value);
  await input.press('Tab');
}

async function fillAgreement(page: Page, lease: LeaseCreatePage, data: LeaseCase) {
  await lease.leaseStatusDropDown.selectOption({ label: data.status });
  await lease.leaseAccountTypeDropDown.selectOption({ label: 'Receivable' });
  await date(page, 'startDate', data.start);
  if (data.expiry) {
    await date(page, 'expiryDate', data.expiry);
  }
  if (data.termination) {
    await date(page, 'terminationDate', data.termination);
    await page.locator('#input-terminationReason').fill(data.reason!);
  } else if (data.reason) {
    await page.locator('#input-cancellationReason').fill(data.reason);
  }
  await lease.leaseRegionTypeDropDown.selectOption({ label: 'South Coast Region' });
  await lease.leaseProgramTypeDropDown.selectOption({ label: 'MoTT Use' });
  await lease.leaseTypeTypeDropDown.selectOption({ label: 'Indemnity letter' });
  const purpose = page.locator('#multiselect-purposes');
  if (!(await purpose.locator('.chip').getByText('BC Ferries', { exact: true }).isVisible())) {
    await lease.leasePurposeTypeDropDown.fill('BC Ferries');
    await purpose.getByText('BC Ferries', { exact: true }).click();
  }
}

async function saveLease(page: Page, lease: LeaseCreatePage, requestMethod: 'POST' | 'PUT') {
  const dialog = page.getByRole('dialog').filter({ hasText: 'Confirm status change' });
  const [response] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.request().method() === requestMethod &&
        /\/leases(?:\/\d+)?$/.test(new URL(res.url()).pathname)
    ),
    (async () => {
      await lease.leaseSaveBtn.click();
      await expect(lease.leaseSaveBtn.or(dialog).first()).toBeVisible();
      if (await dialog.isVisible()) {
        await expect(dialog).toContainText(
          'If you save it, only the administrator can turn it back on.'
        );
        await expect(dialog).toContainText('Do you want to acknowledge and proceed?');
        await dialog.getByTestId('ok-modal-button').click();
      }
    })(),
  ]);
  expect(response.ok(), `Lease save returned HTTP ${response.status()}`).toBeTruthy();
  await expect(lease.leaseSaveBtn).toBeHidden();
}

async function addParcel(page: Page, pid: string) {
  const properties = new PropertiesFileSelectionPage(page);
  await properties.editPropertiesButton.click();
  const map = new MapViewPage(page);
  await map.searchPropertiesPanelToggle();
  const panel = map.searchPropertiesPanel;
  await panel.locator('#input-searchBy').selectOption({ label: 'PID' });
  await panel.getByPlaceholder('Enter a PID').fill(pid);
  await panel.locator('#search-button').click();
  const result = panel.getByTestId('pmbc-search-results-section').getByTestId('search-property-0');
  await result.hover();
  await result.getByRole('button', { name: 'More options', exact: true }).click();
  await result.getByRole('button', { name: 'Add to Open File', exact: true }).click();
  await expect(properties.propertiesInFile).toHaveCount(1);
  await page.getByTestId('save-button').click();
  const confirm = page.getByRole('dialog').filter({ hasText: 'Confirm changes' });
  await expect(confirm).toContainText('You have made changes to the properties in this file.');
  await expect(confirm).toContainText('Do you want to save these changes?');
  await confirm.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('menu-item-property-0')).toContainText(pid);
}

for (const data of cases) {
  test(`Property active Lease indicator: workbook row ${data.row}, ${data.status} displays ${data.active}`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const pid = testParcel(data.row);
    const lease = new LeaseCreatePage(page);
    const detail = new LeaseDetailsPage(page);
    await lease.goto();
    for (const heading of ['Original Agreement', 'Administration']) {
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    for (const input of [
      lease.leaseStatusDropDown,
      lease.leaseAccountTypeDropDown,
      lease.leaseRegionTypeDropDown,
      lease.leaseProgramTypeDropDown,
      lease.leaseTypeTypeDropDown,
      lease.leasePurposeTypeDropDown,
      lease.leaseIntendedUseInput,
      page.locator('#datepicker-startDate'),
      page.locator('#datepicker-expiryDate'),
    ]) {
      await expect(input).toBeVisible();
    }
    await fillAgreement(page, lease, data);
    await saveLease(page, lease, 'POST');
    await expect(page).toHaveURL(/\/lease\/\d+$/);
    await detail.leaseEditBtn.click();
    await fillAgreement(page, lease, data);
    await page.locator('#input-isPublicBenefit').selectOption({ label: 'Unknown' });
    await page.locator('#input-isFinancialGain').selectOption({ label: 'Unknown' });
    await saveLease(page, lease, 'PUT');
    const agreement = page.locator('.form-section').filter({
      has: page.getByRole('heading', { name: 'Original Agreement', exact: true }),
    });
    await expect(agreement).toContainText(data.status);
    await expect(agreement).toContainText('Receivable');
    await expect(agreement).toContainText(data.start);
    await expect(agreement).toContainText(data.expiry ?? '');
    await expect(agreement).toContainText(data.termination ?? '');
    await expect(agreement).toContainText(data.reason ?? '');
    await addParcel(page, pid);

    await new PropertyDetailsPage(page).openFromList(pid);
    await page.getByRole('tab', { name: 'Management', exact: true }).click();
    await expect(page.getByTestId('active-lease-information')).toHaveText(data.active);
  });
}
