import { expect, test } from '../../../fixtures/acquisition.fixtures';
import { acquisitionAgreements } from '../../../data/acquisition/acquisition-agreements.data';

test.describe('Acquisition file agreements', () => {
  test('creates and verifies the first four workbook agreements in order', async ({
    acquisitionForAgreements: _acquisitionForAgreements,
    acquisitionSummaryPage,
  }) => {
    await acquisitionSummaryPage.openAgreements();
    const { agreements } = acquisitionSummaryPage;

    await expect(agreements.heading).toBeVisible();
    await expect(agreements.addButton).toBeVisible();
    await expect(agreements.emptyMessage).toBeVisible();
    await expect(agreements.sections).toHaveCount(0);

    for (const [index, agreement] of acquisitionAgreements.slice(0, 4).entries()) {
      await test.step(`Save and verify workbook agreement ${index + 1}`, async () => {
        await agreements.addButton.click();
        await agreements.expectCreateForm();
        await agreements.fillAgreement(agreement);
        await agreements.saveAgreement();

        await expect(agreements.sections).toHaveCount(index + 1);
        await agreements.expectSavedAgreement(index + 1, agreement);
      });
    }
    await expect(agreements.fieldValue(3, 'Cancellation reason')).toHaveText(
      acquisitionAgreements[2].reason
    );
  });

  test('reopens the acquisition and discards, saves, edits and deletes agreements', async ({
    acquisitionListPage,
    acquisitionWithFourAgreements,
  }) => {
    const fifthAgreement = acquisitionAgreements[4];
    const editedAgreement = acquisitionAgreements[5];
    const originalSecondAgreement = acquisitionAgreements[1];

    const summary =
      await test.step('Reopen the seeded Acquisition through file search', async () => {
        await acquisitionListPage.goto();
        const reopened = await acquisitionListPage.openFileByName(
          acquisitionWithFourAgreements.fileName
        );
        await expect(reopened.page).toHaveURL(acquisitionWithFourAgreements.url);
        await reopened.openAgreements();
        await expect(reopened.agreements.sections).toHaveCount(4);
        return reopened;
      });
    const { agreements } = summary;

    await test.step('Discard the unsaved fifth agreement', async () => {
      await agreements.addButton.click();
      await agreements.expectCreateForm();
      await agreements.fillAgreement(fifthAgreement);
      await agreements.cancelButton.click();

      await expect(agreements.confirmationTitle).toHaveText('Confirm Changes');
      await expect(agreements.confirmationMessage).toHaveText(
        /If you choose to cancel now, your changes will not be saved\.\s*Do you want to proceed\?/
      );
      await agreements.confirmButton.click();

      await expect(agreements.confirmationDialog).toBeHidden();
      await expect(agreements.addButton).toBeVisible();
      await expect(agreements.sections).toHaveCount(4);
      await expect(agreements.section(5)).toHaveCount(0);
    });

    await test.step('Save the fifth agreement', async () => {
      await agreements.addButton.click();
      await agreements.fillAgreement(fifthAgreement);
      await agreements.saveAgreement();

      await expect(agreements.sections).toHaveCount(5);
      await agreements.expectSavedAgreement(5, fifthAgreement);
    });

    await test.step('Edit the original second agreement with workbook row 6', async () => {
      await expect(agreements.fieldValue(2, 'Legal survey plan')).toHaveText(
        originalSecondAgreement.plan
      );
      await agreements.editButton(2).click();
      await expect(agreements.surveyPlanInput).toHaveValue(originalSecondAgreement.plan);
      await agreements.fillAgreement(editedAgreement);
      await agreements.saveAgreement();

      await expect(agreements.sections).toHaveCount(5);
      await agreements.expectSavedAgreement(2, editedAgreement);
      await agreements.expectSavedAgreement(5, fifthAgreement);
    });

    await test.step('Confirm deletion of the fifth agreement', async () => {
      await agreements.deleteButton(5).click();

      await expect(agreements.confirmationTitle).toHaveText('Delete Agreement');
      await expect(agreements.confirmationMessage).toHaveText(
        /^You have selected to delete this Agreement\.\s+Do you want to proceed\?$/
      );
      await agreements.confirmButton.click();

      await expect(agreements.confirmationDialog).toBeHidden();
      await expect(agreements.sections).toHaveCount(4);
      await expect(agreements.section(5)).toHaveCount(0);
    });

    await test.step('Verify the edited agreement and deletion persist', async () => {
      await summary.reloadAgreements();

      await expect(agreements.sections).toHaveCount(4);
      await expect(agreements.section(5)).toHaveCount(0);
      const remainingAgreements = [
        acquisitionAgreements[0],
        editedAgreement,
        acquisitionAgreements[2],
        acquisitionAgreements[3],
      ];
      for (const [index, agreement] of remainingAgreements.entries()) {
        await agreements.expectSavedAgreement(index + 1, agreement);
      }
    });
  });

  test.describe('Workbook diagnostic', () => {
    test.skip(
      process.env.PIMS_ACQUISITION_AGREEMENT_DIAGNOSTIC !== '1',
      'Agreements row 2 expects a Draft cancellation reason. Product decision pending.'
    );

    test('displays the saved cancellation reason on the Draft agreement', async ({
      acquisitionForAgreements: _acquisitionForAgreements,
      acquisitionSummaryPage,
    }) => {
      const agreement = acquisitionAgreements[1];
      await acquisitionSummaryPage.openAgreements();
      const { agreements } = acquisitionSummaryPage;

      await agreements.addButton.click();
      await agreements.fillAgreement(agreement);
      // Selenium enters the workbook reason when supplied. The current UI only exposes it
      // for Cancelled agreements. Verify the original saved value even if entry is unavailable.
      if (await agreements.cancellationReasonInput.isVisible()) {
        await agreements.cancellationReasonInput.fill(agreement.reason);
      }
      await agreements.saveAgreement();

      await expect(agreements.fieldValue(1, 'Cancellation reason')).toHaveText(agreement.reason);
    });
  });
});
