import {
  acquisitionCompletion,
  draftAgreement,
  inProgressTake,
} from '../../../data/acquisition/acquisition-completion.data';
import { expect, test } from '../../../fixtures/acquisition.fixtures';

const draftFailure =
  'You cannot complete a file when there are one or more draft agreements, or one or more draft compensations requisitions.';
const draftResolution =
  'Remove any draft compensations requisitions. Agreements should be set to final, cancelled, or removed.';

test('Acquisition cannot be completed with a workbook draft agreement', async ({
  acquisitionForCompletion,
  acquisitionSummaryPage: file,
}) => {
  await file.openAgreements();
  const { agreements } = file;
  await agreements.addButton.click();
  await agreements.fillAgreement(draftAgreement);
  await agreements.saveAgreement();
  await agreements.expectSavedAgreement(1, draftAgreement);

  await file.requestCompletion(acquisitionForCompletion, acquisitionCompletion);
  await expect(file.completionError).toContainText(draftFailure);
  await expect(file.completionError).toContainText(draftResolution);
});

test('Acquisition cannot be completed without takes', async ({
  acquisitionForCompletion,
  acquisitionSummaryPage: file,
}) => {
  await file.requestCompletion(acquisitionForCompletion, acquisitionCompletion);
  await expect(file.completionError).toHaveText(
    'You cannot complete an acquisition file that has no takes.'
  );
});

test.describe('Completion with an in-progress take', () => {
  test.use({ acquisitionCompletionRow: 21 });
  test.describe.configure({ timeout: 120_000 });

  test('Acquisition cannot be completed with an in-progress take', async ({
    acquisitionForCompletion,
    acquisitionSummaryPage: file,
    acquisitionPropertySelection: properties,
    acquisitionTakesPage: takes,
  }) => {
    await properties.edit();
    await properties.addProperties([{ type: 'PID', value: inProgressTake.pid }]);
    await properties.save();
    await takes.openForProperty(0, inProgressTake.pid);
    await takes.addButton.click();
    await takes.fillDetails(inProgressTake);
    await takes.selectLeasePayableOnly();
    await takes.visibleAreaInput.fill(inProgressTake.area);
    await takes.leaseEndDateInput.fill(inProgressTake.leaseEndDate);
    await takes.leaseEndDateInput.press('Tab');
    await takes.saveButton.click();

    const take = takes.take(0);
    for (const value of [
      inProgressTake.type,
      inProgressTake.status,
      inProgressTake.description,
      inProgressTake.displayedArea,
      inProgressTake.leaseEndDate,
    ]) {
      await expect(take.getByText(value, { exact: true }).first()).toBeVisible();
    }
    await file.requestCompletion(acquisitionForCompletion, acquisitionCompletion);
    await expect(file.completionError).toHaveText(
      'Please ensure all in-progress property takes have been completed or canceled before completing an Acquisition File.'
    );
  });
});

test('Acquisition cannot be completed with a draft H120 requisition', async ({
  acquisitionForCompletion,
  acquisitionSummaryPage: file,
}) => {
  await file.compensationTab.click();
  await file.addRequisitionButton.click();
  await file.viewRequisitionButton.click();
  await expect(file.requisitionStatus).toHaveText('Draft');

  await file.requestCompletion(acquisitionForCompletion, acquisitionCompletion);
  await expect(file.completionError).toContainText(draftFailure);
  await expect(file.completionError).toContainText(draftResolution);
});
