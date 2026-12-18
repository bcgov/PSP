import { Locator, Page } from '@playwright/test';
import { LayoutPage } from './layout/layout.page';

export class MapViewPage extends LayoutPage {
  readonly page: Page;
  readonly searchPropertiesButton: Locator;
  readonly searchPropertiesPanel: Locator;

  constructor(page: Page) {
    super(page);

    this.page = page;
    this.searchPropertiesButton = page.locator('#searchControlButton');
    this.searchPropertiesPanel = page.getByTestId('search-sidebar');
  }

  async goto() {
    await this.page.goto('/mapview');
  }

  async searchPropertiesPanelToggle() {
    await this.searchPropertiesButton.click();
  }

  async openPmbcParcelAction(pid: string, action: string) {
    await this.goto();
    await this.searchPropertiesPanelToggle();
    const panel = this.searchPropertiesPanel;
    await panel.locator('#input-searchBy').selectOption({ label: 'PID' });
    await panel.getByPlaceholder('Enter a PID').fill(pid);
    await panel.locator('#search-button').click();
    const result = panel
      .getByTestId('pmbc-search-results-section')
      .getByTestId('search-property-0');
    await result.hover();
    await result.getByRole('button', { name: 'More options', exact: true }).click();
    await result.getByRole('button', { name: action, exact: true }).click();
  }
}
