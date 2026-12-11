import { expect, Locator, Page } from '@playwright/test';
import type { acquisitionTakes } from '../../data/acquisition/acquisition-takes.data';

const questions = [
  ['isNewHighwayDedication', 'Is there a new highway dedication?'],
  ['isAcquiredForInventory', 'Is this being acquired for MOTT inventory?'],
  ['isNewInterestInSrw', 'Is there a new registered interest in land (SRW, Easement or Covenant)?'],
  ['isNewLandAct', 'Is there a new Land Act tenure?'],
  ['isNewLicenseToConstruct', 'Is there a new Licence for Construction Access (TLCA/LTC)?'],
  ['isLeasePayable', 'Is there a Lease (Payable)?'],
  ['isThereSurplus', 'Is there a Surplus?'],
] as const;

type Take = (typeof acquisitionTakes)[number];

export class AcquisitionTakesPage {
  readonly tab: Locator;
  readonly addButton: Locator;
  readonly saveButton: Locator;
  readonly typeSelect: Locator;
  readonly statusSelect: Locator;
  readonly contaminationSelect: Locator;
  readonly descriptionInput: Locator;
  readonly visibleAreaInput: Locator;
  readonly leaseEndDateInput: Locator;
  readonly currentFileTakesHeading: Locator;
  readonly otherFilesCount: Locator;
  readonly completionDateInput: Locator;
  readonly deleteDialog: Locator;
  readonly confirmDeleteButton: Locator;

  constructor(private readonly page: Page) {
    this.tab = page.getByRole('tab', { name: 'Takes', exact: true });
    this.addButton = page.getByRole('button', { name: 'Add Take', exact: true });
    this.saveButton = page.getByTestId('save-button');
    this.typeSelect = page.locator('#input-takeTypeCode');
    this.statusSelect = page.locator('#input-takeStatusTypeCode');
    this.contaminationSelect = page.locator('#input-takeSiteContamTypeCode');
    this.descriptionInput = page.locator('#input-description');
    this.visibleAreaInput = page.locator('[name="area-sq-meters"]:visible');
    this.leaseEndDateInput = page.locator('#datepicker-leasePayableEndDt');
    this.currentFileTakesHeading = page.getByText('Takes for this property in the current file:', {
      exact: true,
    });
    this.otherFilesCount = page.getByTestId('takes-in-other-files');
    this.completionDateInput = page.locator('#datepicker-completionDt');
    this.deleteDialog = page.getByRole('dialog').filter({ hasText: 'Confirm Delete' });
    this.confirmDeleteButton = this.deleteDialog.getByTestId('ok-modal-button');
  }

  async openForProperty(index: number, identifier: string) {
    const property = this.page.getByTestId(`menu-item-property-${index}`);
    await expect(property).toContainText(identifier);
    await property.click();
    await this.tab.click();
  }

  take(index: number) {
    return this.page.getByTestId(`take-${index}`);
  }

  takeWithDescription(description: string) {
    return this.page.getByTestId(/^take-\d+$/).filter({
      has: this.page.getByText(description, { exact: true }),
    });
  }

  editButton(index: number) {
    return this.take(index).getByTitle('Edit take', { exact: true });
  }

  removeButton(take: Locator) {
    return take.getByTitle('Remove take', { exact: true });
  }

  async reopenForProperty(url: string, index: number, identifier: string) {
    await this.page.goto(url);
    await this.openForProperty(index, identifier);
  }

  async fillDetails(take: {
    type: string;
    status: string;
    contamination: string;
    description: string;
  }) {
    await this.typeSelect.selectOption({ label: take.type });
    await this.statusSelect.selectOption({ label: take.status });
    await this.contaminationSelect.selectOption({ label: take.contamination });
    await this.descriptionInput.fill(take.description);
  }

  async selectLeasePayableOnly() {
    for (const field of [
      'isNewHighwayDedication',
      'isAcquiredForInventory',
      'isNewInterestInSrw',
      'isNewLandAct',
      'isNewLicenseToConstruct',
      'isThereSurplus',
      'isLeasePayable',
    ]) {
      await this.page
        .locator(`input[name="${field}"][value="${field === 'isLeasePayable'}"]`)
        .check();
    }
  }

  async fillTake(data: Take) {
    await this.fillDetails(data);
    const confirmation = this.page.getByRole('dialog').filter({ hasText: 'Confirm change' });
    for (const [index, [field, question]] of questions.entries()) {
      const enabled = data.flags[index];
      const radio = this.page.locator(`input[name="${field}"][value="${enabled}"]`);
      if (!(await radio.isChecked())) {
        await radio.click();
        if (await confirmation.isVisible()) {
          await expect(confirmation).toContainText(
            'The area, if provided, will be cleared. Do you wish to proceed?'
          );
          await confirmation.getByTestId('ok-modal-button').click();
        }
        await expect(radio).toBeChecked();
      }
      const area = data.areas[index];
      if (area) {
        const block = this.page
          .getByText(`${question} *:`, { exact: true })
          .locator('xpath=../../..');
        const metres = block.locator('[name="area-sq-meters"]');
        await metres.fill(String(area));
        await metres.press('Tab');
        for (const [unit, factor] of [
          ['hectares', 0.0001],
          ['sq-feet', 10.76391041671],
          ['acres', 0.000247110891123302],
        ] as const) {
          await expect
            .poll(async () =>
              Number((await block.locator(`[name="area-${unit}"]`).inputValue()).replace(/,/g, ''))
            )
            .toBeCloseTo(area * factor, 4);
        }
      }
    }
    if (data.landAct) {
      await this.page.locator('#input-landActTypeCode').selectOption({ label: data.landAct });
    }
    for (const [field, value] of Object.entries(data.dates)) {
      const date = this.page.locator(`#datepicker-${field}`);
      await date.fill(value);
      await date.press('Tab');
    }
  }

  async expectTake(take: Locator, data: Take) {
    const field = (label: string) =>
      take.getByText(`${label}:`, { exact: true }).locator('xpath=../following-sibling::div');
    await expect(field('Take added on')).toHaveText(/\S/);
    for (const [label, value] of [
      ['Take type *', data.type],
      ['Take status *', data.status],
      ['Site contamination', data.contamination],
      ['Description', data.description],
    ]) {
      await expect(field(label)).toHaveText(value);
    }
    for (const [index, [, question]] of questions.entries()) {
      const label = take.getByText(`${question} *:`, { exact: true });
      await expect(label.locator('xpath=../following-sibling::div')).toHaveText(
        data.flags[index] ? 'Yes' : 'No'
      );
      if (data.areas[index]) {
        const expected = data.areas[index].toLocaleString('en-CA', {
          minimumFractionDigits: 4,
          maximumFractionDigits: 4,
        });
        await expect(
          label.locator('xpath=../../..').getByText(expected, { exact: true })
        ).toBeVisible();
      }
    }
    for (const value of [data.landAct, ...Object.values(data.dates)].filter(Boolean)) {
      await expect(take.getByText(value, { exact: true }).first()).toBeVisible();
    }
  }
}
