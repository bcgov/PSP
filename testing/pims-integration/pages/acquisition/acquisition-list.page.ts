import { Locator, Page } from '@playwright/test';
import { LayoutPage } from '../layout/layout.page';
import { PagedTable } from '../layout/paged-table';
import { AcquisitionSummaryPage } from './acquisition-summary.page';

export class AcquisitionListPage extends LayoutPage {
  readonly page: Page;
  readonly fileNameFilter: Locator;
  readonly searchButton: Locator;
  readonly results: PagedTable;
  readonly heading: Locator;
  readonly createButton: Locator;
  readonly resetButton: Locator;
  readonly searchMode: Locator;
  readonly statusFilter: Locator;
  readonly addressFilter: Locator;
  readonly projectFilter: Locator;
  readonly ownerFilter: Locator;
  readonly pidFilter: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.fileNameFilter = page.getByPlaceholder(
      'Acquisition file number or name or historical file number'
    );
    this.searchButton = page.locator('#search-button');
    this.results = new PagedTable(page, page.getByTestId('acquisitionFilesTable'));
    this.heading = page.getByRole('heading', { name: /Acquisition Files/ });
    this.createButton = page.getByRole('button', { name: /Create|Add.*Acquisition/i });
    this.resetButton = page.getByTestId('reset-button');
    this.searchMode = page.locator('#input-searchBy');
    this.statusFilter = page.locator('#input-acquisitionFileStatusTypeCode');
    this.addressFilter = page.getByPlaceholder('Enter an address');
    this.projectFilter = page.getByPlaceholder('Ministry or alternate project name or number');
    this.ownerFilter = page.getByPlaceholder('Owner');
    this.pidFilter = page.getByPlaceholder('Enter a PID');
  }

  async goto() {
    await this.page.goto('/acquisition/list');
  }

  async searchByName(fileName: string) {
    await this.fileNameFilter.fill(fileName);
    await this.searchButton.click();
  }

  fileRow(fileName: string) {
    return this.results.rows.filter({
      has: this.page.getByRole('cell', { name: fileName, exact: true }),
    });
  }

  async openFileByName(fileName: string) {
    await this.searchByName(fileName);
    const row = this.fileRow(fileName);
    const fileNumberLink = row.getByRole('cell').first().getByRole('link');
    const [filePage] = await Promise.all([this.page.waitForEvent('popup'), fileNumberLink.click()]);
    return new AcquisitionSummaryPage(filePage);
  }
}
