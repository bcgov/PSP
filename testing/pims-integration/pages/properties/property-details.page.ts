import { expect, Page } from '@playwright/test';

// Properties workbook row 3 is shared by Details, Improvements, Documents, and Notes.
export const propertyDetailsRow = {
  pid: '006-482-473',
  address: ['PAIMS: Highway 17', 'Apt 305', 'Buzzer 123'],
  city: 'Delta , Saanich',
  postal: 'V6Z 8H9',
  generalLocation: 'Test General Location',
  legalDescription:
    'LIS: LOT 5, EXCEPT: PART ON SRW PLAN 45999A DISTRICT LOT 175 GROUP 2 NEW WESTMINSTER DISTRICT PLAN 30099 ||| PAIMS: Lot 5 District Lot 175 Group 2 New Westminster District Plan 30099',
  region: 'South Coast Region',
  highwaysDistrict: 'Vancouver Island District',
  electoralDistrict: 'Delta South',
  agriculturalLandReserve: 'Yes',
  railwayBelt: 'No',
  parcelType: 'Crown - Provincial - Unsurveyed',
  municipalZoning: 'The Automated Zone from Properties Details',
  anomalies: ['Charge holders in general'],
  tenure: ['Fee Simple - MoTT', 'Closed Road'],
  area: '65.8986',
  volume: '104.0000',
  volumeType: 'Airspace',
};

export class PropertyDetailsPage {
  constructor(readonly page: Page) {}

  async openFromList(pid: string) {
    await this.page.goto('/properties/list');
    await this.page.locator('#input-searchBy').selectOption({ label: 'PID' });
    await this.page.getByPlaceholder('Enter a PID').fill(pid);
    await this.page.locator('#search-button').click();
    const row = this.page
      .getByTestId('propertiesTable')
      .getByRole('row')
      .filter({
        has: this.page.getByRole('cell', { name: pid, exact: true }),
      });
    await row.getByTestId('view-prop-tab').click();
  }

  async review() {
    for (const name of ['Title', 'Value', 'Property Details']) {
      await this.page.getByRole('tab', { name, exact: true }).click();
    }
    await this.expectLayout();
  }

  async expectLayout() {
    const address = this.section('Property Address');
    await expect(address).toBeVisible();
    if (await address.getByText('Property address not available.', { exact: true }).isVisible()) {
      await expect(
        address.getByText('Property address not available.', { exact: true })
      ).toBeVisible();
    } else {
      for (const field of ['Address', 'City', 'Province', 'Postal code']) {
        await expect(this.field(field)).toBeVisible();
      }
      await expect(this.field('Address').locator('div').first()).toBeVisible();
    }
    for (const section of [
      'Property Attributes',
      'Tenure',
      'Measurements',
      'Surplus Declaration',
    ]) {
      await expect(this.section(section)).toBeVisible();
    }
    for (const field of [
      'MOTT region',
      'Highways district',
      'Electoral district',
      'Agricultural land reserve',
      'Railway belt / Dominion patent',
      'Land parcel type',
      'Municipal zoning',
      'Anomalies',
      'Coordinates',
      'Tenure status',
      'Tenure cleanup',
      'Area',
      'Is this a volumetric parcel?',
      'Surplus declaration type',
      'Surplus declaration date',
      'Comment',
    ]) {
      await expect(this.field(field)).toBeVisible();
    }
    for (const unit of ['sq. metres', 'hectares', 'sq. feet', 'acres']) {
      await expect(this.field('Area').getByText(unit, { exact: true })).toBeVisible();
    }
    const volume = this.field('Volume');
    if (await volume.isVisible()) {
      await expect(this.field('Type')).toBeVisible();
      for (const unit of ['metres3', 'feet3']) {
        await expect(volume.getByText(unit, { exact: true })).toBeVisible();
      }
    }
    const firstNations = this.section('First Nations Information');
    if (await firstNations.isVisible()) {
      await expect(this.field('Band name')).toBeVisible();
      await expect(this.field('Reserve name')).toBeVisible();
    }
  }

  async expectSaved(data = propertyDetailsRow) {
    await this.page.getByRole('tab', { name: 'Property Details', exact: true }).click();
    await expect(this.page.getByTestId('form-title')).toHaveText('Property Information');
    for (const label of ['Civic Address:', 'Plan #:', 'PID #:']) {
      const header = this.page.getByText(label, { exact: true });
      await expect(header).toBeVisible();
      if (label !== 'Plan #:') {
        await expect(header.locator('xpath=../following-sibling::div')).toHaveText(/\S/);
      }
    }
    await expect(this.page.getByText('Historical file #:', { exact: true })).toBeVisible();
    await expect(
      this.page
        .getByText('Historical file #:', { exact: true })
        .locator('xpath=../following-sibling::div')
    ).toBeVisible();
    await expect(this.page.getByTitle('Fit boundaries', { exact: true })).toBeVisible();
    await expect(this.page.getByTitle('Edit property details', { exact: true })).toBeVisible();
    await this.expectLayout();
    const address = this.section('Property Address');
    if (
      !(await address.getByText('Property address not available.', { exact: true }).isVisible())
    ) {
      await expect(this.field('Address').locator(':scope > div')).toHaveText(data.address);
      await expect(this.field('City')).toHaveText(data.city);
      await expect(this.field('Province')).toHaveText('British Columbia');
      await expect(this.field('Postal code')).toHaveText(data.postal);
    }
    for (const [label, value] of [
      ['General location', data.generalLocation],
      ['Legal description', data.legalDescription],
      ['MOTT region', data.region],
      ['Electoral district', data.electoralDistrict],
      ['Agricultural land reserve', data.agriculturalLandReserve],
      ['Railway belt / Dominion patent', data.railwayBelt],
      ['Land parcel type', data.parcelType],
      ['Municipal zoning', data.municipalZoning],
    ]) {
      await expect(this.field(label)).toHaveText(value);
    }
    await expect(this.field('Highways district')).toHaveText(
      new RegExp(`^\\d+-${data.highwaysDistrict}$`)
    );
    await expect(this.field('Anomalies').locator('.chip')).toHaveText(data.anomalies);
    await expect(this.field('Tenure status').locator('.chip')).toHaveText(data.tenure);
    await expect(this.field('Area').getByText(data.area, { exact: true })).toBeVisible();
    await expect(this.field('Volume').getByText(data.volume, { exact: true })).toBeVisible();
    await expect(this.field('Type')).toHaveText(data.volumeType);
    for (const unit of ['metres3', 'feet3']) {
      await expect(this.field('Volume').getByText(unit, { exact: true })).toBeVisible();
    }
    await expect(this.section('Subdivision History')).toContainText(
      'This property is not part of a subdivision'
    );
    await expect(this.section('Consolidation History')).toContainText(
      'This property is not part of a consolidation'
    );
  }

  section(name: string) {
    return this.page.locator('.form-section:visible').filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  field(label: string) {
    return this.page
      .getByText(`${label}:`, { exact: true })
      .filter({ visible: true })
      .locator('xpath=../following-sibling::div');
  }
}
