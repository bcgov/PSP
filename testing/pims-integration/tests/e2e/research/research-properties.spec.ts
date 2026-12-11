import test, { expect, Locator, Page } from '@playwright/test';
import { MapViewPage } from '../../../pages/map-view.page';
import { PropertiesFileSelectionPage } from '../../../pages/properties/properties-file-selection.page';
import { ResearchCreatePage } from '../../../pages/research/research-create.page';
import { ResearchImprovementsPage } from '../../../pages/research/research-improvements-page';
import { ResearchViewFileDetails } from '../../../pages/research/research-view-file-details.page';
import {
  PropertyResearchData,
  propertyResearch,
  researchMapPid,
  researchPropertyPids,
  updatedPropertyResearch,
} from '../../../fixtures/research.fixtures';
import { expectResearchListEntry, researchName } from '../../../fixtures/research-workflow';

async function saveProperties(page: Page) {
  await page.getByTestId('save-button').click();
  const dialog = page.getByRole('dialog').filter({ hasText: 'Confirm changes' });
  await expect(dialog).toContainText('You have made changes to the properties in this file.');
  await expect(dialog).toContainText('Do you want to save these changes?');
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
  const view = page.getByTitle('Change properties');
  const override = page.getByRole('dialog').filter({ hasText: 'User Override Required' });
  await expect(view.or(override).first()).toBeVisible();
  if (await override.isVisible()) {
    await expect(override).toContainText('the record is missing spatial details');
    await expect(override).toContainText('spatial information from the current selection');
    throw new Error(
      'The seeded parcel needs spatial data. Confirming would update shared inventory.'
    );
  }
  await expect(view).toBeVisible();
}

async function openPropertySearch(map: MapViewPage) {
  const searchType = map.searchPropertiesPanel.locator('#input-searchBy');
  await expect(async () => {
    if (!(await searchType.isVisible())) {
      await map.searchPropertiesPanelToggle();
    }
    await expect(searchType).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 10_000 });
}

async function selectParcelAction(result: Locator, action: string) {
  const toggle = result.getByRole('button', { name: 'More options', exact: true });
  const option = result.getByRole('button', { name: action, exact: true });
  await expect(async () => {
    await result.hover();
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
      await toggle.click();
    }
    await expect(option).toBeVisible({ timeout: 10_000 });
  }).toPass({ timeout: 60_000 });
  await option.press('Enter');
}

async function expectPropertySelected(page: Page, selected: Locator) {
  const warning = page.getByRole('dialog').filter({
    hasText: /already been added to one or more research files|not previously in the inventory/i,
  });
  await expect(selected.or(warning).first()).toBeVisible();
  if (await warning.isVisible()) {
    await warning.getByTestId('ok-modal-button').click();
  }
  await expect(selected).toBeVisible();
}

async function editPropertyResearch(page: Page, index: number, data: PropertyResearchData) {
  await page.getByTestId(`menu-item-property-${index}`).click();
  const edit = page.getByTitle('Edit Property Research');
  await edit.click();
  const purposes = page.locator('#multiselect-propertyResearchPurposeTypes');
  const remove = purposes.locator('i.custom-close');
  const existing = await remove.count();
  for (let i = 0; i < existing; i++) {
    await remove.first().click();
  }
  for (const purpose of data.purposes) {
    await purposes.locator('input').fill(purpose);
    await purposes.getByText(purpose, { exact: true }).last().click();
  }
  await page.locator('#input-propertyName').fill(data.name);
  await page.locator('#input-isLegalOpinionRequired').selectOption({ label: data.required });
  await page.locator('#input-isLegalOpinionObtained').selectOption({ label: data.obtained });
  await page.locator('#input-documentReference').fill(data.reference);
  await page.locator('#input-researchSummary').fill(data.comments);
  await page.getByTestId('save-button').click();
  await expect(edit).toBeVisible();

  const details = new ResearchViewFileDetails(page);
  await expect(details.fieldValue('Descriptive name')).toHaveText(data.name);
  await expect(details.fieldValue('Purpose')).toHaveText(data.purposes.join(', '));
  await expect(details.fieldValue("Legal opinion req'd?")).toHaveText(
    data.required === 'Unknown' ? '' : data.required
  );
  await expect(details.fieldValue('Legal opinion obtained?')).toHaveText(
    data.obtained === 'Unknown' ? '' : data.obtained
  );
  await expect(details.fieldValue('Document reference')).toHaveText(data.reference);
  await expect(page.getByText(data.comments, { exact: true })).toBeVisible();
}

test('adds, researches, cancels and removes properties on a research file', async ({ page }) => {
  test.setTimeout(150_000);
  const name = researchName('Properties');
  await new ResearchCreatePage(page).create(name);
  const map = new MapViewPage(page);
  const selection = new PropertiesFileSelectionPage(page);
  const mapSearch = map.searchPropertiesPanel;
  const searchType = mapSearch.locator('#input-searchBy');
  const search = mapSearch.locator('#search-button');
  const reset = mapSearch.locator('#reset-button');
  const firstParcel = mapSearch
    .getByTestId('pmbc-search-results-section')
    .getByTestId('search-property-0');
  const attached = page.getByTestId(/^menu-item-property-\d+$/);

  await selection.editPropertiesButton.click();
  await openPropertySearch(map);
  await searchType.selectOption({ label: 'PIN' });
  await mapSearch.locator('#input-pin').fill('4361431');
  await search.click();
  await selectParcelAction(firstParcel, 'Add to Open File');
  await expectPropertySelected(page, selection.propertiesInFile.nth(0));
  await expect(selection.propertiesInFile).toHaveCount(1);
  await reset.click();

  await searchType.selectOption({ label: 'Address' });
  await mapSearch.locator('#input-address').fill('1818 West Mall');
  await page.locator('.suggestionList li').first().click();
  await search.click();
  const marker = page
    .locator('.leaflet-marker-pane')
    .getByRole('button', { name: 'Marker' })
    .last();
  await map.searchPropertiesPanelToggle();
  await marker.press('Enter', { timeout: 15_000 });
  await page.getByTestId('quick-info-more-options').click();
  await page.getByRole('button', { name: 'Add to Open File', exact: true }).click();
  await expectPropertySelected(page, selection.propertiesInFile.nth(1));
  await expect(selection.propertiesInFile).toHaveCount(2);
  await openPropertySearch(map);
  await reset.click();

  await searchType.selectOption({ label: 'Lat/Long' });
  const coordinates = {
    'latitude.degrees': '48',
    'latitude.minutes': '53',
    'latitude.seconds': '23.888',
    'longitude.degrees': '123',
    'longitude.minutes': '30',
    'longitude.seconds': '14.876',
  };
  for (const [coordinate, value] of Object.entries(coordinates)) {
    await mapSearch.locator(`[id="number-input-coordinates.${coordinate}"]`).fill(value);
  }
  await mapSearch.locator('[id="input-coordinates.latitude.direction"]').selectOption('N');
  await mapSearch.locator('[id="input-coordinates.longitude.direction"]').selectOption('W');
  await search.click();
  await map.searchPropertiesPanelToggle();
  await marker.press('Enter', { timeout: 15_000 });
  await page.getByTestId('quick-info-more-options').click();
  await page.getByRole('button', { name: 'Add to Open File', exact: true }).click();
  await expectPropertySelected(page, selection.propertiesInFile.nth(2));
  await expect(selection.propertiesInFile).toHaveCount(3);
  await openPropertySearch(map);
  await reset.click();
  await saveProperties(page);

  await expect(attached).toContainText(researchPropertyPids);
  const improvements = new ResearchImprovementsPage(page);
  await improvements.improvementTabClick();
  await expect(improvements.researchImprovementsProperties).toHaveCount(
    researchPropertyPids.length
  );
  for (const [index, property] of propertyResearch.entries()) {
    await editPropertyResearch(page, index, property);
  }
  await page.getByTestId('menu-item-summary').click();

  await selection.editPropertiesButton.click();
  await openPropertySearch(map);
  await searchType.selectOption({ label: 'POI Name' });
  await mapSearch.locator('#input-name').fill('langley');
  await page.locator('.suggestionList li').first().click();
  await search.click();
  await map.searchPropertiesPanelToggle();
  await marker.press('Enter', { timeout: 15_000 });
  await page.getByTestId('quick-info-more-options').click();
  await page.getByRole('button', { name: 'Add to Open File', exact: true }).click();
  await expectPropertySelected(page, selection.propertiesInFile.nth(3));
  await expect(selection.propertiesInFile).toHaveCount(4);
  await page.getByTestId('cancel-button').click();
  await page.getByRole('dialog').getByTestId('ok-modal-button').click();
  await expect(attached).toHaveCount(3);

  await selection.editPropertiesButton.click();
  await selection.propertiesInFile.last().click();
  await expect(selection.propertiesInFile).toHaveCount(2);
  await saveProperties(page);
  await expect(attached).toHaveCount(2);
  await editPropertyResearch(page, 0, updatedPropertyResearch);
  await expectResearchListEntry(page, name, 'Active', 'Northern Region, South Coast Region');
});

test('creates a research file from a parcel found by PID on the map', async ({ page }) => {
  const name = researchName('From map');
  const map = new MapViewPage(page);
  await map.goto();
  await openPropertySearch(map);
  await map.searchPropertiesPanel.locator('#input-searchBy').selectOption({ label: 'PID' });
  await map.searchPropertiesPanel.locator('#input-pid').fill(researchMapPid);
  await map.searchPropertiesPanel.locator('#search-button').click();
  const result = map.searchPropertiesPanel
    .getByTestId('pmbc-search-results-section')
    .getByTestId('search-property-0');
  await selectParcelAction(result, 'Create Research File');

  const selection = new PropertiesFileSelectionPage(page);
  await expectPropertySelected(page, selection.propertiesInFile.first());
  const propertyName = 'Automated Property from Pin';
  await selection.addNameSelectedProperty(propertyName, 0);
  const create = new ResearchCreatePage(page);
  await create.researchNameInput.fill(name);
  await create.confirmButtonClick();
  await page.waitForURL(/\/research\/\d+/);
  await expect(page.getByTestId('menu-item-property-0')).toContainText(propertyName);
  await expectResearchListEntry(page, name, 'Active', 'South Coast Region');
});
