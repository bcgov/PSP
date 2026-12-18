import { expect, Locator, Page } from '@playwright/test';
import { formatApiDate } from '../../utils/utils';

export type AgreementData = {
  status: string;
  type: string;
  plan: string;
  reason?: string;
  dates: {
    agreementDate: string;
    completionDate: string;
    terminationDate: string;
    possessionDate: string;
  };
  price: string;
  days: string;
  deposit: string;
};

// Match FastDatePicker's input pattern and the agreement view's currency formatter.
const inputDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export class AgreementComponent {
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly addButton: Locator;
  readonly sections: Locator;
  readonly formHeading: Locator;
  readonly financialHeading: Locator;
  readonly statusSelect: Locator;
  readonly typeSelect: Locator;
  readonly surveyPlanInput: Locator;
  readonly cancellationReasonInput: Locator;
  readonly agreementDateInput: Locator;
  readonly completionDateInput: Locator;
  readonly terminationDateInput: Locator;
  readonly possessionDateInput: Locator;
  readonly purchasePriceInput: Locator;
  readonly depositDueInput: Locator;
  readonly depositAmountInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly confirmationDialog: Locator;
  readonly confirmationTitle: Locator;
  readonly confirmationMessage: Locator;
  readonly confirmButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: /^Agreements\b/ });
    this.emptyMessage = page.getByText('There are no agreements indicated in this file.', {
      exact: true,
    });
    this.addButton = page.getByRole('button', { name: 'Add Agreement', exact: true });
    this.sections = page.locator(
      '.form-section:has(> h2 [data-testid^="agreements["][data-testid$=".edit-btn"])'
    );
    this.formHeading = page.getByRole('heading', { name: 'Agreement Details', exact: true });
    this.financialHeading = page.getByText('Financial', { exact: true });
    this.statusSelect = page.locator('#input-agreementStatusTypeCode');
    this.typeSelect = page.locator('#input-agreementTypeCode');
    this.surveyPlanInput = page.locator('#input-legalSurveyPlanNum');
    this.cancellationReasonInput = page.locator('#input-cancellationNote');
    this.agreementDateInput = page.locator('#datepicker-agreementDate');
    this.completionDateInput = page.locator('#datepicker-completionDate');
    this.terminationDateInput = page.locator('#datepicker-terminationDate');
    this.possessionDateInput = page.locator('#datepicker-possessionDate');
    this.purchasePriceInput = page.locator('#input-purchasePrice');
    this.depositDueInput = page.locator('#input-noLaterThanDays');
    this.depositAmountInput = page.locator('#input-depositAmount');
    this.saveButton = page.getByTestId('save-button');
    this.cancelButton = page.getByTestId('cancel-button');
    this.confirmationDialog = page.getByRole('dialog');
    this.confirmationTitle = this.confirmationDialog.locator('.modal-title');
    this.confirmationMessage = this.confirmationDialog.locator('.modal-body');
    this.confirmButton = this.confirmationDialog.getByTestId('ok-modal-button');
  }

  section(number: number) {
    return this.sections.filter({
      has: this.editButton(number),
    });
  }

  editButton(number: number) {
    return this.page.getByTestId(`agreements[${number - 1}].edit-btn`);
  }

  deleteButton(number: number) {
    return this.section(number).getByTestId(`agreements[${number - 1}].delete-btn`);
  }

  fieldValue(number: number, label: string) {
    // SectionField does not expose a value ID for these fields. Its label and value columns are siblings.
    return this.section(number).locator(
      `div:has(> label:text-is(${JSON.stringify(`${label}:`)})) + div`
    );
  }

  async expectCreateForm() {
    await expect(this.formHeading).toBeVisible();
    await expect(this.financialHeading).toBeVisible();
    for (const [label, control] of [
      ['Agreement status', this.statusSelect],
      ['Legal survey plan', this.surveyPlanInput],
      ['Agreement type', this.typeSelect],
      ['Agreement date', this.agreementDateInput],
      ['Completion date', this.completionDateInput],
      ['Termination date', this.terminationDateInput],
      ['Possession date', this.possessionDateInput],
      ['Purchase price', this.purchasePriceInput],
      ['Deposit due no later than', this.depositDueInput],
      ['Deposit amount', this.depositAmountInput],
    ] as const) {
      await expect(control, label).toBeVisible();
      await expect(
        this.page.locator('.row.pb-2').filter({ has: control }).getByText(`${label}:`, {
          exact: true,
        })
      ).toBeVisible();
    }
  }

  async fillAgreement(agreement: AgreementData) {
    await this.statusSelect.selectOption({ label: agreement.status });
    await this.typeSelect.selectOption({ label: agreement.type });
    await this.surveyPlanInput.fill(agreement.plan);
    if (agreement.status === 'Cancelled' && agreement.reason !== undefined) {
      await this.cancellationReasonInput.fill(agreement.reason);
    }
    for (const [input, date] of [
      [this.agreementDateInput, agreement.dates.agreementDate],
      [this.completionDateInput, agreement.dates.completionDate],
      [this.terminationDateInput, agreement.dates.terminationDate],
      [this.possessionDateInput, agreement.dates.possessionDate],
    ] as const) {
      await input.fill(inputDate.format(new Date(date)));
      await input.press('Tab');
    }
    await this.fillCurrencyInput(this.purchasePriceInput, agreement.price);
    await this.depositDueInput.fill(agreement.days);
    await this.fillCurrencyInput(this.depositAmountInput, agreement.deposit);
  }

  private async fillCurrencyInput(input: Locator, value: string) {
    // Masked currency inputs can retain an existing value when fill sends a single input event.
    await input.fill('');
    if (value !== '') {
      await input.pressSequentially(value);
    }
    await input.press('Tab');
    await expect(input).toHaveValue(value === '' ? '' : money.format(Number(value)));
  }

  async saveAgreement() {
    await this.saveButton.click();
    await expect(this.addButton).toBeVisible();
  }

  async expectSavedAgreement(number: number, agreement: AgreementData) {
    await expect(
      this.section(number).getByText(`Agreement ${number}`, { exact: true })
    ).toBeVisible();
    for (const [label, value] of [
      ['Agreement status', agreement.status],
      ['Legal survey plan', agreement.plan],
      ['Agreement type', agreement.type],
      ['Agreement date', formatApiDate(agreement.dates.agreementDate)],
      ['Completion date', formatApiDate(agreement.dates.completionDate)],
      ['Termination date', formatApiDate(agreement.dates.terminationDate)],
      ['Possession date', formatApiDate(agreement.dates.possessionDate)],
      ['Purchase price', money.format(Number(agreement.price))],
      ['Deposit due no later than', `${agreement.days} days`],
      ['Deposit amount', money.format(Number(agreement.deposit))],
    ]) {
      await expect(this.fieldValue(number, label), `Agreement ${number} • ${label}`).toHaveText(
        value
      );
    }
  }
}
