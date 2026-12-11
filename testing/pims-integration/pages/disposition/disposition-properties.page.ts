import { expect, Page } from '@playwright/test';
import { MapViewPage } from '../map-view.page';
import { PropertiesFileSelectionPage } from '../properties/properties-file-selection.page';

export class DispositionPropertiesPage extends PropertiesFileSelectionPage {
  private readonly map = new MapViewPage(this.page);

  constructor(page: Page) {
    super(page);
  }

  propertyLink(index: number) {
    return this.page.getByTestId(`menu-item-property-${index}`);
  }

  async edit() {
    await this.editPropertiesButton.click();
    await expect(this.page.getByTestId('save-button')).toBeVisible();
  }

  async add(
    mode: 'PID' | 'Plan #' | 'Historical File #' | 'POI Name' | 'Lat/Long',
    fields: Record<string, string>,
    index = 0,
    source: 'pmbc' | 'pims' = 'pmbc'
  ) {
    const panel = this.map.searchPropertiesPanel;
    const searchBy = panel.locator('#input-searchBy');
    if (!(await searchBy.isVisible())) {
      await this.map.searchPropertiesPanelToggle();
    }
    await searchBy.selectOption({ label: mode });
    for (const [field, value] of Object.entries(fields)) {
      const input = panel.locator(`[id="input-${field}"]`);
      if (field.endsWith('.direction')) {
        await input.selectOption({ label: value });
      } else {
        await input.fill(value);
      }
    }
    await panel.locator('#search-button').click();
    const result = panel
      .getByTestId(`${source}-search-results-section`)
      .getByTestId(`search-property-${index}`);
    await expect(result).toBeVisible();
    await result.hover();
    await result.getByRole('button', { name: 'More options', exact: true }).click();
    await result.getByRole('button', { name: 'Add to Open File', exact: true }).click();
    const warning = this.page.getByRole('dialog').filter({
      hasText: 'This property has already been added to one or more disposition files.',
    });
    const added = this.propertiesInFile.last();
    await expect(warning.or(added).first()).toBeVisible();
    if (await warning.isVisible()) {
      await expect(warning).toContainText('Do you want to acknowledge and proceed?');
      await warning.getByTestId('ok-modal-button').click();
    }
    await expect(added).toBeVisible();
  }

  async save() {
    await this.page.getByTestId('save-button').click();
    const dialog = this.page.getByRole('dialog').filter({ hasText: 'Confirm changes' });
    await expect(dialog).toContainText('You have made changes to the properties in this file.');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(this.page.getByRole('tab', { name: 'File Details', exact: true })).toBeVisible();
  }

  async editParcelDetails() {
    const edit = this.page.getByTitle('Edit property details', { exact: true });
    await edit.click();
    const input = (field: string) => this.page.locator(`[id="input-${field}"]`);
    for (const name of ['Property Address', 'Attributes', 'Tenure', 'Measurements']) {
      await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    const address = this.page.locator('.form-section').filter({
      has: this.page.getByRole('heading', { name: 'Property Address', exact: true }),
    });
    for (let line = 3; line >= 2; line--) {
      if (await input(`address.streetAddress${line}`).isVisible()) {
        await address.getByTestId('remove-button').click();
      }
    }
    await address.getByRole('button', { name: '+ Add an address line', exact: true }).click();
    for (const [field, value] of Object.entries({
      'address.streetAddress1': '4883 Granville St',
      'address.streetAddress2': 'Apt 788',
      'address.municipality': 'Vancouver',
      'address.postal': 'V6H 3M2',
      municipalZoning: 'Automated Disposition zone',
    })) {
      await input(field).fill(value);
    }
    const historicalFiles = this.page.getByTestId('historical-number-row-0').getByRole('button');
    for (
      let count = await this.page.getByTestId(/^historical-number-row-/).count();
      count > 0;
      count--
    ) {
      await historicalFiles.click();
    }
    for (const [field, label] of Object.entries({
      regionTypeCode: 'South Coast Region',
      districtTypeCode: 'Thompson-Nicola District',
      isRwyBeltDomPatent: 'No',
      propertyTypeCode: 'Crown - Federal - Surveyed',
    })) {
      await input(field).selectOption({ label });
    }
    for (const [field, selections] of [
      ['anomalies', ['Assignment of rent', 'Building liens']],
      ['tenures', ['Fee Simple - Private']],
      ['tenureCleanups', []],
    ] as const) {
      const control = this.page.locator(`#multiselect-${field}`);
      const chips = control.locator('.chip');
      for (let count = await chips.count(); count > 0; count--) {
        await chips.first().getByRole('img').click();
      }
      for (const label of selections) {
        await control.locator('input').fill(label);
        await control.getByText(label, { exact: true }).click();
      }
    }
    await this.page.locator('[name="area-sq-meters"]').fill('1200.1212');
    await input('true').check();
    await this.page.locator('[name="volume-cubic-meters"]').fill('8900.9877');
    await input('volumetricParcelTypeCode').selectOption({ label: 'Sub-surface' });
    await this.page.getByTestId('save-button').click();
    await expect(edit).toBeVisible();
    for (const value of [
      '4883 Granville St',
      'Apt 788',
      'V6H 3M2',
      'Automated Disposition zone',
      'Sub-surface',
    ]) {
      await expect(this.page.getByText(value, { exact: true })).toBeVisible();
    }
  }
}
