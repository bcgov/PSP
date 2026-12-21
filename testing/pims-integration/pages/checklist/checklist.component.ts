import { expect, Locator, Page } from '@playwright/test';

export class ChecklistComponent {
  readonly tab: Locator;
  readonly editButton: Locator;
  readonly saveButton: Locator;
  readonly updatedMessage: Locator;
  readonly statusControls: Locator;
  readonly savedFields: Locator;

  constructor(page: Page) {
    const panel = page.getByRole('tabpanel').filter({ visible: true });
    this.tab = page.getByRole('tab', { name: 'Checklist', exact: true });
    this.editButton = page.getByTitle('Edit checklist', { exact: true });
    this.saveButton = page.getByTestId('save-button');
    this.updatedMessage = panel.getByText(/This checklist was last updated/);
    this.statusControls = page.locator('select[name^="checklistSections"][name$=".statusType"]');
    this.savedFields = panel.locator('.form-section .row > div:has(> label) + div');
  }

  async open() {
    await this.tab.click();
    await this.editButton.waitFor({ state: 'visible' });
  }

  async edit() {
    await this.editButton.click();
    await this.saveButton.waitFor({ state: 'visible' });
  }

  async selectStatus(index: number, label: string) {
    await this.statusControls.nth(index).selectOption({ label });
  }

  selectedStatus(index: number) {
    return this.statusControls.nth(index).locator('option:checked');
  }

  async save() {
    await this.saveButton.click();
    await this.editButton.waitFor({ state: 'visible' });
  }

  async expectSavedStatus(index: number, label: string) {
    await expect(this.savedFields.nth(index).getByText(label, { exact: true })).toBeVisible();
  }
}
