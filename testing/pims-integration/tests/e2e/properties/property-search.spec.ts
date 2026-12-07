import { expect, Page, test } from '@playwright/test';
import { MapViewPage } from '../../../pages/map-view.page';

async function searchProperty(page: Page, mode: 'PID' | 'Plan #', value: string) {
  const map = new MapViewPage(page);
  await map.goto();
  await map.searchPropertiesPanelToggle();
  const panel = map.searchPropertiesPanel;
  await panel.locator('#input-searchBy').selectOption({ label: mode });
  const placeholder = mode === 'PID' ? 'Enter a PID' : 'Enter a plan number';
  await panel.getByPlaceholder(placeholder).fill(value);
  await panel.locator('#search-button').click();
  return panel;
}

test('shows no search results for an invalid property PID', async ({ page }) => {
  // SearchProperties row 10.
  await searchProperty(page, 'PID', '000-000-999');
  await expect(page.getByText('No search results found', { exact: true })).toBeVisible();
});

test('shows Title and Value among the four tabs for a non-inventory property', async ({ page }) => {
  // SearchProperties row 6.
  const pid = '005-670-217';
  const panel = await searchProperty(page, 'PID', pid);
  await expect(
    panel.getByTestId('pmbc-search-results-section').getByText(pid, { exact: true })
  ).toBeVisible();
  const pins = page
    .locator('.leaflet-marker-pane')
    .getByRole('button', { name: 'Marker', exact: true });
  await expect(pins).toHaveCount(1);
  await pins.first().click();
  const tabs = page
    .getByRole('tablist')
    .filter({ has: page.getByRole('tab', { name: 'Title', exact: true }) });
  await expect(tabs.getByRole('tab')).toHaveCount(4);
  await expect(tabs.getByRole('tab', { name: 'Title', exact: true })).toBeVisible();
  await expect(tabs.getByRole('tab', { name: 'Value', exact: true })).toBeVisible();
});

test('shows linked files in all five PIMS Files sections for a property', async ({ page }) => {
  // SearchProperties row 24.
  const panel = await searchProperty(page, 'PID', '015-380-521');
  await panel.getByTestId('pims-search-results-section').getByTestId('search-property-0').click();
  await page.getByRole('tab', { name: 'PIMS Files', exact: true }).click();
  await expect(
    page.getByText('This property is associated with the following files', { exact: false })
  ).toBeVisible();
  for (const name of ['Research', 'Acquisition', 'Leases/Licences', 'Management', 'Disposition']) {
    const section = page.locator('.form-section').filter({
      has: page.getByRole('heading').filter({ has: page.getByText(name, { exact: true }) }),
    });
    await expect(section.getByRole('heading')).toContainText(/[1-9]\d*/);
    await section.getByTitle('expand-section', { exact: true }).click();
    const table = section.getByTestId('associationFiles');
    await expect(table).toBeVisible();
    await expect(table.locator('.tbody').getByRole('row').first()).toBeVisible();
  }
});

test('shows strata plan, legal notations and registered charges for a multiproperty plan', async ({
  page,
}) => {
  // SearchProperties row 39.
  const panel = await searchProperty(page, 'Plan #', 'LMS220');
  await panel.getByTestId('pims-search-results-section').getByTestId('search-property-0').click();
  const plan = page.getByRole('tab', { name: 'Plan', exact: true });
  const tabs = page.getByRole('tablist').filter({ has: plan });
  await expect(tabs.getByRole('tab')).toHaveCount(10);
  await plan.click();
  const details = page.getByRole('tabpanel').filter({
    has: page.getByRole('heading', { name: 'Strata Plan Common Property Details' }),
  });
  for (const heading of [
    'Strata Plan Common Property Details',
    'Legal Notations on Strata Common Property',
    'Charges on Strata Common Property',
  ]) {
    await expect(details.getByRole('heading', { name: heading, exact: true })).toBeVisible();
  }
  for (const label of [
    'Strata plan number:',
    'Land title district:',
    'Legal notations#:',
    'Legal notations:',
    'Status:',
    'Cancellation date:',
    'Registration #:',
    'Nature:',
    'Registered date:',
    'Registered owner:',
  ]) {
    await expect(details.getByText(label, { exact: true }).first()).toBeVisible();
  }
});

async function openInventoryProperty(page: Page, mode: 'PID' | 'Plan #', value: string) {
  const panel = await searchProperty(page, mode, value);
  await panel.getByTestId('pims-search-results-section').getByTestId('search-property-0').click();
}

async function expectLayerFields(page: Page, key: string, headings: RegExp[], labels: string[]) {
  await page.locator(`a[data-rb-event-key="${key}"]`).click();
  const content = page.getByRole('tabpanel').filter({ visible: true });
  for (const heading of headings) {
    await expect(content.getByText(heading).first()).toBeVisible();
  }
  for (const label of labels) {
    await expect(
      content
        .locator('label')
        .filter({
          hasText: new RegExp(`^${label.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&')}:?$`),
        })
        .first()
    ).toBeVisible();
  }
  return content;
}

test('shows Highway and Other layer details for the inventory plan', async ({ page }) => {
  // SearchProperties row 40.
  await openInventoryProperty(page, 'Plan #', 'NWP68848');
  const highway = await expectLayerFields(
    page,
    'highway',
    [/^Highway Research/],
    [
      'Id',
      'Global Id',
      'Unique Id',
      'Hyperlink to plan documents',
      'Plan annotation',
      'MOTT plan',
      'Vetting Status',
      'Shape type',
      'Pending classification',
      'MOTT file',
      'Gazette published date',
      'Gazette published on',
      'Prov public highway type',
      'Order in council',
      'Short legal description',
      'Survey plan',
      'Parent parcel',
      'Parcelmapbc comment',
      'Create time',
      'Update time',
      'Create user',
      'Update user',
      'Ltsa create time',
      'Ltsa update time',
      'Ltsa create user',
      'Ltsa update user',
      'Related gazettes',
      'Relative path',
    ]
  );
  await expect(highway.getByTestId('tooltip-icon-layer-tab-tooltip')).toBeVisible();
  await expectLayerFields(
    page,
    'other',
    [/^Municipality Information/, /^Electoral District Information/],
    [
      'Municipality Name',
      'Electoral District Id',
      'Electoral District Name',
      'Electoral District Size (square meteres)',
    ]
  );
});

test('shows PMBC and Crown layer details for the inventory PID', async ({ page }) => {
  // SearchProperties row 41.
  await openInventoryProperty(page, 'PID', '008-741-972');
  await expect(page.locator('a[data-rb-event-key="pmbc"]')).toBeVisible();
  await expectLayerFields(
    page,
    'pmbc',
    [/^LTSA ParcelMap data/],
    [
      'Parcel PID',
      'Parcel PIN',
      'Plan number',
      'Owner type',
      'Municipality',
      'Regional district',
      'Parcel class',
      'Survey designation one',
      'Survey designation two',
      'Survey designation three',
    ]
  );
  await expectLayerFields(
    page,
    'crown',
    [/^Crown Land Tenures/],
    [
      'Intrid sid',
      'Tenure stage',
      'Tenure type',
      'Tenure subtype',
      'Tenure purpose',
      'Tenure subpurpose',
      'Crown lands file',
      'Application type cde',
      'Tenure document',
      'Tenure expiry',
      'Tenure location',
      'Tenure legal description',
      'Tenure area in hectares',
      'Responsible business unit',
      'Disposition transaction sid',
      'Code chr stage',
      'Feature code',
      'Feature area sqm',
      'Feature length m',
      'Objectid',
    ]
  );
});
