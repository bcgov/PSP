import { expect, Locator, Page, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { acquisitionTakes } from '../../../fixtures/acquisition-takes.data';
import { AcquisitionCreatePage } from '../../../pages/acquisition/acquisition-create.page';
import { ManagementPropertiesPage } from '../../../pages/management/management-properties.page';

const questions = [
  ['isNewHighwayDedication', 'Is there a new highway dedication?'],
  ['isAcquiredForInventory', 'Is this being acquired for MOTT inventory?'],
  ['isNewInterestInSrw', 'Is there a new registered interest in land (SRW, Easement or Covenant)?'],
  ['isNewLandAct', 'Is there a new Land Act tenure?'],
  ['isNewLicenseToConstruct', 'Is there a new Licence for Construction Access (TLCA/LTC)?'],
  ['isLeasePayable', 'Is there a Lease (Payable)?'],
  ['isThereSurplus', 'Is there a Surplus?'],
] as const;

type Take = (typeof acquisitionTakes)[number];

async function fillTake(page: Page, data: Take) {
  for (const [field, value] of [
    ['takeTypeCode', data.type],
    ['takeStatusTypeCode', data.status],
    ['takeSiteContamTypeCode', data.contamination],
  ]) {
    await page.locator(`#input-${field}`).selectOption({ label: value });
  }
  await page.locator('#input-description').fill(data.description);
  const confirmation = page.getByRole('dialog').filter({ hasText: 'Confirm change' });
  for (const [index, [field, question]] of questions.entries()) {
    const enabled = data.flags[index];
    const radio = page.locator(`input[name="${field}"][value="${enabled}"]`);
    if (!(await radio.isChecked())) {
      await radio.click();
      if (await confirmation.isVisible()) {
        await expect(confirmation).toContainText(
          'The area, if provided, will be cleared. Do you wish to proceed?'
        );
        await confirmation.getByTestId('ok-modal-button').click();
      }
      await expect(radio).toBeChecked();
    }
    const area = data.areas[index];
    if (area) {
      const block = page.getByText(`${question} *:`, { exact: true }).locator('xpath=../../..');
      const metres = block.locator('[name="area-sq-meters"]');
      await metres.fill(String(area));
      await metres.press('Tab');
      for (const [unit, factor] of [
        ['hectares', 0.0001],
        ['sq-feet', 10.76391041671],
        ['acres', 0.000247110891123302],
      ] as const) {
        await expect
          .poll(async () =>
            Number((await block.locator(`[name="area-${unit}"]`).inputValue()).replace(/,/g, ''))
          )
          .toBeCloseTo(area * factor, 4);
      }
    }
  }
  if (data.landAct) {
    await page.locator('#input-landActTypeCode').selectOption({ label: data.landAct });
  }
  for (const [field, value] of Object.entries(data.dates)) {
    const date = page.locator(`#datepicker-${field}`);
    await date.fill(value);
    await date.press('Tab');
  }
}

async function expectTake(take: Locator, data: Take) {
  const field = (label: string) =>
    take.getByText(`${label}:`, { exact: true }).locator('xpath=../following-sibling::div');
  await expect(field('Take added on')).toHaveText(/\S/);
  for (const [label, value] of [
    ['Take type *', data.type],
    ['Take status *', data.status],
    ['Site contamination', data.contamination],
    ['Description', data.description],
  ]) {
    await expect(field(label)).toHaveText(value);
  }
  for (const [index, [, question]] of questions.entries()) {
    const label = take.getByText(`${question} *:`, { exact: true });
    await expect(label.locator('xpath=../following-sibling::div')).toHaveText(
      data.flags[index] ? 'Yes' : 'No'
    );
    if (data.areas[index]) {
      const expected = data.areas[index].toLocaleString('en-CA', {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      });
      await expect(
        label.locator('xpath=../../..').getByText(expected, { exact: true })
      ).toBeVisible();
    }
  }
  for (const value of [data.landAct, ...Object.values(data.dates)].filter(Boolean)) {
    await expect(take.getByText(value, { exact: true }).first()).toBeVisible();
  }
}

test('creates five takes across three Acquisition parcels, updates and deletes a take', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const create = new AcquisitionCreatePage(page);
  const name = `Automated Acquisition File - Takes ${randomUUID().slice(0, 8)}`;
  await create.goto();
  await create.setFileNameInput(name);
  await create.regionSelect.selectOption({ label: 'South Coast Region' });
  await create.acquisitionTypeSelect.selectOption({ label: 'Consensual Agreement' });
  await create.confirmButtonClick();
  await expect(page).toHaveURL(/\/acquisition\/\d+$/);
  const url = page.url();
  const properties = new ManagementPropertiesPage(page);
  await properties.edit();
  await properties.addProperties([
    { type: 'PID', value: '010-764-135' },
    { type: 'PIN', value: '1821391' },
    { type: 'Address', value: '1818 Corn' },
  ]);
  await properties.save();
  const identifiers = ['010-764-135', '015-069-940', '007-095-333'];
  const openTakes = async (index: number) => {
    const property = page.getByTestId(`menu-item-property-${index}`);
    await expect(property).toContainText(identifiers[index]);
    await property.click();
    await page.getByRole('tab', { name: 'Takes', exact: true }).click();
  };
  const add = page.getByRole('button', { name: 'Add Take', exact: true });
  const save = page.getByTestId('save-button');
  const takeWith = (description: string) =>
    page.getByTestId(/^take-\d+$/).filter({ has: page.getByText(description, { exact: true }) });
  for (const data of acquisitionTakes.slice(0, 5)) {
    await openTakes(data.property);
    await expect(
      page.getByText('Takes for this property in the current file:', { exact: true })
    ).toBeVisible();
    await expect(page.getByTestId('takes-in-other-files')).toHaveText(/\d+/);
    await add.click();
    await expect(page.locator('#datepicker-completionDt')).toBeVisible();
    await fillTake(page, data);
    await save.click();
    await expectTake(takeWith(data.description), data);
  }

  const update = acquisitionTakes[5];
  await page.goto(url);
  await openTakes(update.property);
  await page.getByTestId(`take-${update.index}`).getByTitle('Edit take', { exact: true }).click();
  await fillTake(page, update);
  await save.click();
  const take = takeWith(update.description);
  await expectTake(take, update);
  await take.getByTitle('Remove take', { exact: true }).click();
  const dialog = page.getByRole('dialog').filter({ hasText: 'Confirm Delete' });
  await expect(dialog).toContainText('Are you sure you want to delete this item?');
  await dialog.getByTestId('ok-modal-button').click();
  await expect(take).toHaveCount(0);
});
