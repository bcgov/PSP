import { expect, Locator, Page } from '@playwright/test';
import { AgreementComponent } from '../agreements/agreement.component';
import { LayoutPage } from '../layout/layout.page';
import { ReminderComponent } from '../reminder/reminder.component';

export class AcquisitionSummaryPage extends LayoutPage {
  readonly page: Page;

  readonly fileDetailsTab: Locator;
  readonly agreementsTab: Locator;
  readonly documentsTab: Locator;
  readonly editChecklistButton: Locator;
  readonly noticeOfClaimReceivedDateLabel: Locator;
  readonly editFileButton: Locator;
  readonly fileStatusSelect: Locator;
  readonly deliveryDateInput: Locator;
  readonly estimatedCompletionDateInput: Locator;
  readonly saveButton: Locator;
  readonly statusConfirmation: Locator;
  readonly completionError: Locator;
  readonly compensationTab: Locator;
  readonly addRequisitionButton: Locator;
  readonly viewRequisitionButton: Locator;
  readonly requisitionStatus: Locator;

  readonly noticeOfClaimReminder: ReminderComponent;
  readonly agreements: AgreementComponent;

  constructor(page: Page) {
    super(page);

    this.page = page;

    this.fileDetailsTab = page.getByRole('tab', {
      name: 'File Details',
    });
    this.agreementsTab = page.getByRole('tab', { name: 'Agreements', exact: true });
    this.documentsTab = page.getByRole('tab', { name: 'Documents', exact: true });
    this.editChecklistButton = page.getByTitle('Edit checklist', { exact: true });
    this.agreements = new AgreementComponent(page);
    this.editFileButton = page.getByTitle('Edit acquisition file', { exact: true });
    this.fileStatusSelect = page.locator('#input-fileStatusTypeCode');
    this.deliveryDateInput = page.locator('#datepicker-deliveryDate');
    this.estimatedCompletionDateInput = page.locator('#datepicker-estimatedCompletionDate');
    this.saveButton = page.getByTestId('save-button');
    const dialog = page.getByRole('dialog');
    this.statusConfirmation = dialog.filter({ hasText: 'Confirm status change' });
    this.completionError = dialog.filter({ hasText: 'Error' }).locator('.modal-body');
    this.compensationTab = page.getByRole('tab', { name: 'Compensation', exact: true });
    this.addRequisitionButton = page.getByRole('button', { name: 'Add Requisition', exact: true });
    this.viewRequisitionButton = page
      .getByTestId('AcquisitionCompensationTable')
      .getByTestId(/^compensation-view-/);
    this.requisitionStatus = page.getByTestId('compensation-status');

    this.noticeOfClaimReceivedDateLabel = page.getByText('Received date:', { exact: true });

    this.noticeOfClaimReminder = new ReminderComponent(
      page,
      page.getByRole('button', {
        name: 'Reminder for Received date',
      })
    );
  }

  async openAgreements() {
    await this.agreementsTab.click();
    await this.agreements.heading.waitFor({ state: 'visible' });
  }

  async reloadAgreements() {
    await this.page.reload();
    await this.openAgreements();
  }

  async requestCompletion(
    url: string,
    data: { status: string; deliveryDate: string; estimatedCompletionDate: string }
  ) {
    await this.page.goto(url);
    await this.fileDetailsTab.click();
    await this.editFileButton.click();
    await this.fileStatusSelect.selectOption({ label: data.status });
    await this.deliveryDateInput.fill(data.deliveryDate);
    await this.deliveryDateInput.press('Tab');
    await this.estimatedCompletionDateInput.fill(data.estimatedCompletionDate);
    await this.estimatedCompletionDateInput.press('Tab');
    await this.saveButton.click();
    await expect(this.statusConfirmation.or(this.completionError).first()).toBeVisible();
    if (await this.statusConfirmation.isVisible()) {
      await expect(this.statusConfirmation).toContainText(
        'If you save it, only the administrator can turn it back on.'
      );
      await expect(this.statusConfirmation).toContainText(
        'Do you want to acknowledge and proceed?'
      );
      await this.statusConfirmation.getByTestId('ok-modal-button').click();
    }
  }
}
