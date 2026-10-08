import {  Locator, Page } from '@playwright/test';
import { LayoutPage } from '../layout/layout.page';

export class PropertiesFileSelectionPage extends LayoutPage {
    readonly page: Page;

      // Search Properties
    readonly searchSectionTitle: Locator;
    readonly searchSectionSubfileTitle: Locator;
    readonly searchSectionInstructions: Locator;
    readonly searchSectionSubfileInstructions: Locator;
    readonly addPropertyToFileButton: Locator;

    // Selected Properties
    readonly selectedIdentifierHeader: Locator;
    readonly selectedDescriptiveNameHeader: Locator;
    readonly selectedTooltipIcon: Locator;
    readonly noPropertiesSelected: Locator;
    readonly propertiesInFile: Locator;
    readonly propertiesInLease: Locator;

    // File
    readonly editPropertiesButton: Locator;

    // Attached properties
    readonly activeProperties: Locator;
    readonly inactiveProperties: Locator;

    // Modal
    readonly confirmationModal: Locator;


    constructor(page: Page) {
        super(page);
        this.page = page;

        this.searchSectionTitle = page.getByText('Properties to include in this file', {
        exact: true,
        });

        this.searchSectionSubfileTitle = page.getByText(
        'Properties to include in this sub-file',
        { exact: true },
        );

        this.searchSectionInstructions = page.locator(
        "//div[contains(text(),'Properties to include in this file')]/parent::div/parent::h2/following-sibling::div/div[1]",
        );

        this.searchSectionSubfileInstructions = page.locator(
        "//div[contains(text(),'Properties to include in this sub-file')]/parent::div/parent::h2/following-sibling::div/div[1]",
        );

        this.addPropertyToFileButton = page
        .getByText('Add selected property')
        .locator('..');

        this.selectedIdentifierHeader = page.locator(
        "div.collapse.show > div > div",
        { hasText: 'Identifier' },
        );

        this.selectedDescriptiveNameHeader = page.locator(
        "div.collapse.show > div > div",
        { hasText: 'Provide a descriptive name for this land' },
        );

        this.selectedTooltipIcon = page.getByTestId(
        'tooltip-icon-property-selector-tooltip',
        );

        this.noPropertiesSelected = page.getByText('No Properties selected');

        this.propertiesInFile = page.locator(
        "button[data-testid*='delete-property']",
        );

        this.propertiesInLease = page.locator(
        "div.align-items-center.my-3.no-gutters.row",
        );

        this.editPropertiesButton = page.locator(
        "button[title='Change properties']",
        );

        this.activeProperties = page.locator(
        "div[data-testid='Active-section'] > div",
        );

        this.inactiveProperties = page.locator(
        "div[data-testid='Inactive-section'] > div",
        );

        this.confirmationModal = page.locator('.modal-content');
    }

    async addNameSelectedProperty(name: string, index: number): Promise<void> {
        await this.page
            .locator(`[id="input-properties.${index}.name"]`)
            .fill(name);
    }


}