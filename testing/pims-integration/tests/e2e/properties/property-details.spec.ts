import { expect, test } from '@playwright/test';
import {
  PropertyDetailsPage,
  propertyDetailsRow as data,
} from '../../../pages/properties/property-details.page';

function editablePid() {
  const pid = process.env.PIMS_PROPERTY_DETAILS_TEST_PID;
  if (!pid || pid === data.pid || !/^\d{3}-\d{3}-\d{3}$/.test(pid)) {
    throw new Error(
      'PIMS_PROPERTY_DETAILS_TEST_PID must identify an isolated editable fixture for Properties workbook row 3.'
    );
  }
  return pid;
}

test('updates Property Information, discards the first edit and verifies saved values', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const property = new PropertyDetailsPage(page);
  await property.openFromList(editablePid());
  await property.review();
  const edit = page.getByTitle('Edit property details', { exact: true });
  const input = (name: string) => page.locator(`[id="input-${name}"]`);
  const fill = async () => {
    const address = property.section('Property Address');
    for (const id of [
      'address.streetAddress1',
      'address.municipality',
      'address.postal',
      'regionTypeCode',
      'districtTypeCode',
      'isRwyBeltDomPatent',
      'propertyTypeCode',
      'municipalZoning',
      'surplusDeclarationType',
      'suplusDelarationComment',
    ]) {
      await expect(input(id)).toBeVisible();
    }
    for (const heading of [
      'Property Address',
      'Property Attributes',
      'Tenure',
      'Measurements',
      'Surplus Declaration',
    ]) {
      await expect(property.section(heading)).toBeVisible();
    }
    for (const field of [
      'Electoral district',
      'Agricultural land reserve',
      'Area',
      'Is this a volumetric parcel?',
    ]) {
      await expect(property.field(field)).toBeVisible();
    }
    for (const id of ['anomalies', 'tenures', 'tenureCleanups']) {
      await expect(page.locator(`#multiselect-${id}_input`)).toBeVisible();
    }
    await expect(page.locator('#datepicker-surplusDeclarationDate')).toBeVisible();
    for (const unit of ['area-sq-meters', 'area-hectares', 'area-sq-feet', 'area-acres']) {
      await expect(page.locator(`[name="${unit}"]`)).toBeVisible();
    }
    for (const id of ['true', 'false']) {
      await expect(input(id)).toBeVisible();
    }
    for (const line of [3, 2]) {
      if (await input(`address.streetAddress${line}`).isVisible()) {
        await address.getByTestId('remove-button').click();
      }
    }
    for (const [index, line] of data.address.entries()) {
      if (index > 0) {
        await address.getByRole('button', { name: '+ Add an address line', exact: true }).click();
      }
      await input(`address.streetAddress${index + 1}`).fill(line);
    }
    for (const [field, value] of Object.entries({
      'address.municipality': data.city,
      'address.postal': data.postal,
      generalLocation: data.generalLocation,
      landLegalDescription: data.legalDescription,
      municipalZoning: data.municipalZoning,
    })) {
      await input(field).fill(value);
    }
    for (const [field, label] of Object.entries({
      regionTypeCode: data.region,
      districtTypeCode: data.highwaysDistrict,
      isRwyBeltDomPatent: data.railwayBelt,
      propertyTypeCode: data.parcelType,
    })) {
      await input(field).selectOption({ label });
    }
    const historical = page.getByTestId(/^historical-number-remove-button-/);
    for (let count = await historical.count(); count > 0; count--) {
      await historical.first().click();
    }
    for (const [index, [number, type]] of [
      ['A1-000', 'PS'],
      ['A1', 'LIS'],
      ['A2', 'Other'],
    ].entries()) {
      await page.getByTestId('add-historical-number').click();
      await input(`historicalNumbers.${index}.historicalNumber`).fill(number);
      await page.getByTestId(`select-historical-type-${index}`).selectOption({ label: type });
    }
    await input('historicalNumbers.2.otherHistoricalNumberType').fill(
      'Other type of Historical File'
    );
    for (const [field, values] of [
      ['anomalies', data.anomalies],
      ['tenures', data.tenure],
      ['tenureCleanups', []],
      ['roadTypes', []],
    ] as const) {
      const control = page.locator(`#multiselect-${field}`);
      const chips = control.locator('.chip');
      for (let count = await chips.count(); count > 0; count--) {
        await chips.first().getByRole('img').click();
      }
      for (const value of values) {
        await control.locator('input').fill(value);
        await control.getByText(value, { exact: true }).click();
      }
    }
    await page.locator('[name="area-sq-meters"]').fill(data.area);
    await input('true').check();
    await expect(page.locator('[name="volume-cubic-feet"]')).toBeVisible();
    await page.locator('[name="volume-cubic-meters"]').fill(data.volume);
    await input('volumetricParcelTypeCode').selectOption({ label: data.volumeType });
  };

  await edit.click();
  await fill();
  await page.getByTestId('cancel-button').click();
  const confirmation = page.getByRole('dialog').filter({ hasText: 'Do you want to proceed?' });
  await confirmation.getByTestId('ok-modal-button').click();
  await expect(edit).toBeVisible();
  await edit.click();
  await fill();
  await page.getByTestId('save-button').click();
  await expect(edit).toBeVisible();
  await property.expectSaved();
});
