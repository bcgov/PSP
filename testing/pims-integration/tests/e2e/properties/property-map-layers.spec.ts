import { expect, test } from '@playwright/test';
import { MapViewPage } from '../../../pages/map-view.page';

const layers: { toggle: string; ids: string[] }[] = [
  {
    toggle: 'DispositionLayers',
    ids: ['DispositionLayers', 'disposition', 'disposition_complete'],
  },
  {
    toggle: 'LeaseLayers',
    ids: ['LeaseLayers', 'lease_receivable', 'lease_payable'],
  },
  {
    toggle: 'InterestLayers',
    ids: [
      'InterestLayers',
      'license_to_construct_take',
      'land_act_take',
      'srw_take',
      'surplus_take',
      'inventory_take',
    ],
  },
  {
    toggle: 'administrative_group',
    ids: [
      'currentEconomicRegions',
      'moti',
      'motiHighwayDistricts',
      'municipalities',
      'regionalDistricts ',
    ],
  },
  {
    toggle: 'administrative_group',
    ids: [],
  },
  {
    toggle: 'legalHighwayResearch',
    ids: [
      'legalHighwayResearch',
      'gazettedHighway',
      'closedHighway',
      'parentParcelAcquisition',
      'section107Plan',
      'motiPlan',
      'motiPlanFootprint',
      'plans',
    ],
  },
  {
    toggle: 'legalHighwayResearch',
    ids: [],
  },
  {
    toggle: 'firstNations',
    ids: [
      'firstNations',
      'firstNationsReserves',
      'firstNationTreatyAreas',
      'firstNationTreatyLands',
      'firstNationTreatyRelatedLands',
      'firstNationTreatySideAgreement',
    ],
  },
  {
    toggle: 'firstNations',
    ids: [],
  },
  {
    toggle: 'landOwnership',
    ids: [
      'landOwnership',
      'crownLeases',
      'crownInventory',
      'crownInclusions',
      'crownLandLicenses',
      'crownTenures',
      'crownSurveyParcels',
      'parcelBoundaries',
      'srwInterestParcels',
    ],
  },
  {
    toggle: 'landOwnership',
    ids: [],
  },
  {
    toggle: 'zoning',
    ids: ['zoning', 'agriculturalLandReserve'],
  },
  {
    toggle: 'zoning',
    ids: [],
  },
  {
    toggle: 'electoral',
    ids: ['electoral', 'currentElectoralDistricts'],
  },
  {
    toggle: 'electoral',
    ids: [],
  },
  {
    toggle: 'federal_bc_parks',
    ids: ['federal_bc_parks', 'federalParks', 'bcParks'],
  },
];

test('renders PIMS and external map layer groups and their controls', async ({ page }) => {
  const map = new MapViewPage(page);
  await map.goto();
  const toggle = page.locator('#layersControlButton');
  await toggle.click();
  const title = page.getByText('Map Layers:', { exact: true });
  await expect(title).toBeVisible();
  await expect(page.getByText('PIMS', { exact: true })).toBeVisible();
  await expect(page.getByText('External', { exact: true })).toBeVisible();
  await expect(page.getByText('Administrative Boundaries', { exact: true })).toBeVisible();
  await expect(page.locator('#administrative_group')).toBeVisible();
  for (const id of ['research', 'acquisition', 'management']) {
    await expect(page.locator(`input[id="${id}"]`)).toBeVisible();
    await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
  }
  for (const group of layers) {
    await page
      .locator(`[id="${group.toggle}"]`)
      .locator('xpath=../../preceding-sibling::div[1]')
      .click();
    for (const id of group.ids) {
      await expect(page.locator(`input[id="${id}"]`)).toBeVisible();
      await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
    }
  }
  await toggle.click();
  await expect(title).toBeHidden();
});
