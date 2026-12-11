import { expect, test } from '@playwright/test';
import { leaseDocuments, leaseDocumentUpdate } from '../../../data/shared/file-document-cases.data';
import { LeaseCreatePage } from '../../../pages/leases/lease-create.page';
import { FileDocumentsWorkflow } from '../../../pages/documents/file-documents-workflow';

test('uploads and edits Lease workbook documents', async ({ page }) => {
  test.setTimeout(300_000);
  const form = new LeaseCreatePage(page);
  await form.goto();
  await form.leaseStatusDropDown.selectOption({ label: 'Draft' });
  await form.leaseAccountTypeDropDown.selectOption({ label: 'Payable (MOTT as tenant)' });
  await form.leaseRegionTypeDropDown.selectOption({ label: 'South Coast Region' });
  await form.leaseProgramTypeDropDown.selectOption({ label: 'MoTT Use' });
  await form.leaseTypeTypeDropDown.selectOption({ label: 'Indemnity letter' });
  await form.leasePurposeTypeDropDown.fill('Park and Ride');
  await page.locator('#multiselect-purposes').getByText('Park and Ride', { exact: true }).click();
  for (const [field, value] of [
    ['startDate', 'May 18, 2023'],
    ['expiryDate', 'Mar 22, 2024'],
  ]) {
    const date = page.locator(`#datepicker-${field}`);
    await date.fill(value);
    await date.press('Tab');
  }
  const [saved] = await Promise.all([
    page.waitForResponse(
      (res) => res.request().method() === 'POST' && new URL(res.url()).pathname.endsWith('/leases')
    ),
    form.leaseSaveBtn.click(),
  ]);
  expect(saved.ok()).toBeTruthy();
  const record: { lFileNo: string } = await saved.json();
  await page.getByRole('tab', { name: 'Documents', exact: true }).click();
  const documents = new FileDocumentsWorkflow(page);
  await documents.expectListControls();
  const names = await documents.uploadAndVerify(leaseDocuments);
  await documents.editAndRemove(
    names[0],
    leaseDocuments[0],
    leaseDocumentUpdate,
    'Brief Note document'
  );
  await page.goto('/lease/list');
  await page
    .locator('#status-selector .chip')
    .filter({ hasText: 'Active' })
    .getByRole('img')
    .click();
  await page.locator('#input-searchBy').selectOption({ label: 'L-File #' });
  await page.getByPlaceholder('Enter an L-File number').fill(record.lFileNo);
  await page.locator('#search-button').click();
  await expect(
    page.getByTestId('leasesTable').getByRole('link', { name: record.lFileNo, exact: true })
  ).toBeVisible();
});
