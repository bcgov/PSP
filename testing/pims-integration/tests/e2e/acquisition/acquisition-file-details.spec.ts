import { expect, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  AcquisitionDetailData,
  acquisitionDetails,
} from '../../../data/acquisition/acquisition-details.data';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { AcquisitionListPage } from '../../../pages/acquisition/acquisition-list.page';
import { selectContact } from '../../../pages/layout/select-contact';
import { MapViewPage } from '../../../pages/map-view.page';
import { PropertiesFileSelectionPage } from '../../../pages/properties/properties-file-selection.page';

const input = (page: Page, name: string) => page.locator(`[id="input-${name}"]`);

async function fillDetails(
  page: Page,
  data: AcquisitionDetailData,
  name: string,
  mode: 'main' | 'replace' | 'subfile' = 'main'
) {
  for (const [fieldName, value] of Object.entries({
    ...(mode === 'subfile' ? {} : { fileStatusTypeCode: data.status }),
    region: data.region,
    acquisitionType: data.type,
    ...data.selects,
  })) {
    await input(page, fieldName).selectOption({ label: value });
  }
  await input(page, 'fileName').fill(name);
  if (data.project && mode !== 'subfile') {
    const project = page.getByPlaceholder('Type to search for a Project');
    await project.fill(data.project[0]);
    await page.getByRole('option').filter({ hasText: data.project[1] }).click();
  }
  if (data.product && mode !== 'subfile') {
    await input(page, 'product').selectOption({ label: data.product.join(' ') });
  }
  for (const [fieldName, value] of Object.entries(data.text)) {
    await input(page, fieldName).fill(value);
  }
  for (const [fieldName, value] of Object.entries(data.dates)) {
    const date = page.locator(`[id="datepicker-${fieldName}"]`);
    await date.fill(value);
    await date.press('Tab');
  }
  for (const [selector, values] of [
    ['progressStatuses', data.progress],
    ['takingStatuses', data.takes],
  ] as const) {
    const control = page.locator(`#multiselect-${selector}`);
    const chips = control.locator('.chip');
    for (let remaining = await chips.count(); remaining > 0; remaining--) {
      await chips.first().getByRole('img').click();
    }
    for (const value of values) {
      await control.getByRole('textbox').fill(value);
      await control.getByText(value, { exact: true }).click();
    }
  }
  if (mode === 'replace') {
    for (const remove of [
      page.getByTestId(/^team\.\d+\.remove-button$/),
      page.getByTestId(/^owners\[\d+\]-remove-button$/),
    ]) {
      for (let remaining = await remove.count(); remaining > 0; remaining--) {
        await remove.last().click();
        await page.getByRole('dialog').getByTestId('ok-modal-button').click();
        await expect(remove).toHaveCount(remaining - 1);
      }
    }
  }
  for (const [index, member] of data.team.entries()) {
    await page.getByTestId('add-team-member').click();
    const row = page.getByTestId(`teamMemberRow[${index}]`);
    await row.getByTestId('select-profile').selectOption({ label: member.role });
    await selectContact(page, row.getByTitle('Select Contact', { exact: true }), member.name);
    if (member.primary) {
      await input(page, `team.${index}.primaryContactId`).selectOption({ label: member.primary });
    }
  }
  for (const [index, owner] of data.owners.entries()) {
    const prefix = `owners[${index}]`;
    await page.getByTestId('add-file-owner').click();
    await page
      .getByTestId(
        `radio-${prefix}.isorganization-${owner.organization ? 'corporation' : 'individual'}`
      )
      .check();
    if (owner.primary) {
      await page.getByTestId(`radio-${prefix}.isprimarycontact-primary contact`).check();
    }
    for (const [fieldName, value] of Object.entries(owner.values)) {
      await input(page, `${prefix}.${fieldName}`).fill(value);
    }
    for (const [lineNumber, address] of owner.address.entries()) {
      if (lineNumber > 0) {
        await page
          .getByRole('button', { name: '+ Add an address line', exact: true })
          .last()
          .click();
      }
      await input(page, `${prefix}.address.streetAddress${lineNumber + 1}`).fill(address);
    }
    await input(page, `${prefix}.address.countryId`).selectOption({ label: owner.country });
    if (owner.province) {
      await input(page, `${prefix}.address.provinceId`).selectOption({ label: owner.province });
    }
    if (owner.otherCountry) {
      await input(page, `${prefix}.address.countryOther`).fill(owner.otherCountry);
    }
    await input(page, `${prefix}.address.municipality`).fill(owner.city ?? '');
    await input(page, `${prefix}.address.postal`).fill(owner.postal ?? '');
  }
  for (const [contact, name] of [
    ['ownerSolicitors', data.solicitor],
    ['ownerRepresentatives', data.representative],
  ]) {
    if (name) {
      const contactInput = input(page, `${contact}.0.contact.id`);
      await selectContact(
        page,
        contactInput.locator('xpath=../../..').getByTitle('Select Contact'),
        name
      );
    }
  }
  if (data.primary) {
    await input(page, 'ownerSolicitors.0.primaryContactId').selectOption({ label: data.primary });
  }
}

async function expectDetails(page: Page, data: AcquisitionDetailData, name: string) {
  const summary = page.getByRole('tabpanel').filter({ visible: true });
  for (const value of [
    name,
    data.region,
    data.type,
    ...(data.project ?? []),
    ...(data.product ?? []),
    ...Object.values(data.selects),
    ...Object.values(data.text),
    ...Object.values(data.dates),
    ...data.progress,
    ...data.takes,
    ...data.team.flatMap(({ role, name, primary }) => [role, name, primary]),
    data.solicitor,
    data.representative,
    data.primary,
  ]) {
    if (value) {
      await expect(summary).toContainText(value);
    }
  }
  for (const [index, owner] of data.owners.entries()) {
    const row = summary.getByTestId(`owner[${index}]`);
    await expect(row).toContainText(owner.values.lastNameAndCorpName);
    if (owner.values.givenName) {
      await expect(row).toContainText(owner.values.givenName);
    }
  }
  await expect(page.getByText(data.status, { exact: true }).first()).toBeVisible();
}

async function createMinimum(page: Page, data: AcquisitionDetailData, name: string) {
  const create = new AcquisitionCreatePage(page);
  await create.setFileNameInput(name);
  await create.acquisitionTypeSelect.selectOption({ label: data.type });
  await create.regionSelect.selectOption({ label: data.region });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  await page.getByRole('tab', { name: 'File Details', exact: true }).click();
}

async function expectListed(page: Page, name: string, url: string) {
  await new AcquisitionListPage(page).goto();
  await page
    .getByPlaceholder('Acquisition file number or name or historical file number')
    .fill(name);
  await page.locator('#search-button').click();
  const row = page
    .getByTestId('acquisitionFilesTable')
    .getByRole('row')
    .filter({
      has: page.getByRole('cell', { name, exact: true }),
    });
  await expect(row.getByRole('link').first()).toHaveAttribute('href', new URL(url).pathname);
}

test('adds workbook Acquisition details, discards and saves the updated file', async ({ page }) => {
  test.setTimeout(240_000);
  const suffix = randomUUID().slice(0, 8);
  const initial = acquisitionDetails[1];
  const update = acquisitionDetails[2];
  const initialName = `${initial.name} ${suffix}`;
  const updatedName = `${update.name} ${suffix}`;
  await new AcquisitionCreatePage(page).goto();
  await createMinimum(page, initial, initialName);
  const edit = page.getByTitle('Edit acquisition file', { exact: true });
  const save = page.getByTestId('save-button');
  await edit.click();
  await fillDetails(page, initial, initialName);
  await save.click();
  await expect(edit).toBeVisible();
  await expectDetails(page, initial, initialName);
  await page.getByRole('tab', { name: 'Notes', exact: true }).click();
  await expect(
    page.getByText('Acquisition File status changed from Active to Hold', { exact: true })
  ).toBeVisible();
  await page.getByRole('tab', { name: 'File Details', exact: true }).click();
  const url = page.url();
  await expectListed(page, initialName, url);
  await page.goto(url);
  await page.getByRole('tab', { name: 'File Details', exact: true }).click();
  await edit.click();
  await fillDetails(page, update, updatedName, 'replace');
  await page.getByTestId('cancel-button').click();
  const discard = page.getByRole('dialog').filter({ hasText: 'Do you want to proceed?' });
  await discard.getByTestId('ok-modal-button').click();
  await expectDetails(page, initial, initialName);
  await edit.click();
  await fillDetails(page, update, updatedName, 'replace');
  await save.click();
  await expect(edit).toBeVisible();
  await expectDetails(page, update, updatedName);
  await expectListed(page, updatedName, url);
});

test('discards an empty Acquisition and creates a draft from the PMBC result', async ({ page }) => {
  test.setTimeout(120_000);
  const pid = '014-991-705';
  const data = acquisitionDetails[17];
  const name = `${data.name} ${randomUUID().slice(0, 8)}`;
  const map = new MapViewPage(page);
  const create = new AcquisitionCreatePage(page);
  const properties = new PropertiesFileSelectionPage(page);
  await map.openPmbcParcelAction(pid, 'Create Acquisition File');
  await expect(properties.propertiesInFile).toHaveCount(1);
  await expect(create.fileNameInput).toBeVisible();
  await expect(create.regionSelect).toBeVisible();
  await expect(create.acquisitionTypeSelect).toBeVisible();
  await create.cancelButton.click();
  await expect(create.fileNameInput).toBeHidden();
  await map.openPmbcParcelAction(pid, 'Create Acquisition File');
  await expect(properties.propertiesInFile).toHaveCount(1);
  await createMinimum(page, data, name);
  await expect(page.getByTestId('menu-item-property-0')).toContainText(pid);
  const edit = page.getByTitle('Edit acquisition file', { exact: true });
  await edit.click();
  await fillDetails(page, data, name);
  await page.getByTestId('save-button').click();
  await expect(edit).toBeVisible();
  await expectDetails(page, data, name);
  await expectListed(page, name, page.url());
});

test('creates and verifies a sub-interest file with its parent project and product', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const suffix = randomUUID().slice(0, 8);
  const main = acquisitionDetails[22];
  const sub = acquisitionDetails[23];
  const mainName = `${main.name} ${suffix}`;
  const subName = `${sub.name} ${suffix}`;
  await new AcquisitionCreatePage(page).goto();
  await createMinimum(page, main, mainName);
  const mainUrl = page.url();
  const edit = page.getByTitle('Edit acquisition file', { exact: true });
  await edit.click();
  await fillDetails(page, main, mainName);
  const save = page.getByTestId('save-button');
  await save.click();
  await expect(edit).toBeVisible();
  await expectDetails(page, main, mainName);
  const subfiles = page.getByRole('tab', { name: /Sub-interest|Sub-files/i });
  await subfiles.click();
  await page.getByRole('button', { name: 'Add Sub-interest File', exact: true }).click();
  await expect(
    page.getByText('Create Acquisition Sub-Interest File', { exact: true })
  ).toBeVisible();
  await fillDetails(page, sub, subName, 'subfile');
  await save.click();
  await expect(page).not.toHaveURL(mainUrl);
  await page.getByRole('tab', { name: 'File Details', exact: true }).click();
  await expectDetails(page, sub, subName);
  const subUrl = page.url();
  await page.goto(mainUrl);
  await subfiles.click();
  const row = page.getByRole('row').filter({ hasText: subName });
  await expect(row.getByRole('link').first()).toHaveAttribute('href', new URL(subUrl).pathname);
  await expectListed(page, subName, subUrl);
});
