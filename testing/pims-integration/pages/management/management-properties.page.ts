import { expect, Page } from '@playwright/test';
import { MapViewPage } from '../map-view.page';
import { PropertiesFileSelectionPage } from '../properties/properties-file-selection.page';

export type ManagementParcelSearch =
  | { type: 'PID' | 'PIN'; value: string }
  | { type: 'Address'; value: string };

export class ManagementPropertiesPage extends PropertiesFileSelectionPage {
  private readonly map: MapViewPage;

  constructor(page: Page) {
    super(page);
    this.map = new MapViewPage(page);
  }

  async edit() {
    await this.editPropertiesButton.click();
    await expect(this.page.getByTestId('save-button')).toBeVisible();
  }

  async addProperties(queries: readonly ManagementParcelSearch[]) {
    const panel = this.map.searchPropertiesPanel;
    const mode = panel.locator('#input-searchBy');
    if (!(await mode.isVisible())) {
      await this.map.searchPropertiesPanelToggle();
    }
    for (const [index, query] of queries.entries()) {
      await mode.selectOption({ label: query.type });
      await panel.locator(`#input-${query.type.toLowerCase()}`).fill(query.value);
      if (query.type === 'Address') {
        await this.page.locator('.suggestionList li').first().click();
      }
      await panel.locator('#search-button').click();
      if (query.type === 'Address') {
        await this.map.searchPropertiesPanelToggle();
        await this.page
          .locator('.leaflet-marker-pane')
          .getByRole('button', { name: 'Marker' })
          .last()
          .press('Enter', { timeout: 15_000 });
        await this.page.getByTestId('quick-info-more-options').click();
        await this.page
          .getByRole('button', { name: 'Add to Open File', exact: true })
          .press('Enter', { timeout: 10_000 });
      } else {
        const result = panel
          .getByTestId('pmbc-search-results-section')
          .getByTestId('search-property-0');
        await expect(
          result,
          `Expected a PMBC result for ${query.type} ${query.value}`
        ).toBeVisible();
        const toggle = result.getByRole('button', { name: 'More options', exact: true });
        await expect(async () => {
          await result.hover();
          if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
            await toggle.click();
          }
          const action = result.getByRole('button', { name: 'Add to Open File', exact: true });
          await expect(action).toBeVisible({ timeout: 2_000 });
          await action.press('Enter', { timeout: 2_000 });
        }).toPass({ timeout: 10_000 });
      }
      const item = this.propertiesInFile.nth(index);
      const warning = this.page.getByRole('dialog').filter({
        hasText: /Not inventory property|already been added to one or more management files/i,
      });
      await expect(item.or(warning).first()).toBeVisible();
      if (await warning.isVisible()) {
        await warning.getByTestId('ok-modal-button').click();
      }
      await expect(item).toBeVisible();
      if (!(await mode.isVisible())) {
        await this.map.searchPropertiesPanelToggle();
      }
      await panel.locator('#reset-button').click();
    }
  }

  async save() {
    const dialog = this.page.getByRole('dialog');
    await this.page.getByTestId('save-button').click();
    const confirm = dialog.filter({ hasText: 'Confirm changes' });
    await expect(confirm).toContainText('You have made changes to the properties in this file.');
    await expect(confirm).toContainText('Do you want to save these changes?');
    await confirm.getByRole('button', { name: 'Save', exact: true }).click();

    const override = dialog.filter({ hasText: 'User Override Required' });
    await expect(
      this.page.getByRole('tab', { name: 'File Details' }).or(override).first()
    ).toBeVisible();
    if (await override.isVisible()) {
      await expect(override).toContainText(
        'You have added one or more properties to the management file that are not in the MOTT Inventory'
      );
      await override.getByTestId('ok-modal-button').click();
    }
    await expect(this.page.getByRole('tab', { name: 'File Details' })).toBeVisible();
  }
}
