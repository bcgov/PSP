import { dispositionAgreements } from '../../../data/disposition/disposition-agreements.data';
import { expect, test } from '../../../fixtures/disposition.fixtures';

test.describe.configure({ timeout: 120_000 });

test('creates, discards, edits and deletes Disposition workbook agreements', async ({
  dispositionFile,
  dispositionPage,
}) => {
  const [original, update] = dispositionAgreements;

  await test.step('Create the first workbook agreement', async () => {
    await dispositionPage.openAgreements();
    const { agreements } = dispositionPage;
    await expect(agreements.heading).toBeVisible();
    await expect(agreements.emptyMessage).toBeVisible();
    await expect(agreements.sections).toHaveCount(0);
    await agreements.addButton.click();
    await agreements.expectCreateForm();
    await agreements.fillAgreement(original);
    await agreements.saveAgreement();
    await expect(agreements.sections).toHaveCount(1);
    await agreements.expectSavedAgreement(1, original);
  });

  const reopened =
    await test.step('Find and reopen the file through Disposition search', async () => {
      const fileUrl = dispositionPage.page.url();
      const file = await dispositionPage.reopenFromList(dispositionFile);
      await expect(file.page).toHaveURL(fileUrl);
      await file.openAgreements();
      await file.agreements.expectSavedAgreement(1, original);
      return file;
    });
  const { agreements } = reopened;

  await test.step('Discard and then save the second workbook agreement', async () => {
    await agreements.addButton.click();
    await agreements.expectCreateForm();
    await agreements.fillAgreement(update);
    await agreements.cancelButton.click();
    await expect(agreements.confirmationTitle).toHaveText('Confirm Changes');
    await expect(agreements.confirmationMessage).toContainText(
      'If you choose to cancel now, your changes will not be saved.'
    );
    await expect(agreements.confirmationMessage).toContainText('Do you want to proceed?');
    await agreements.confirmButton.click();
    await expect(agreements.confirmationDialog).toBeHidden();
    await expect(agreements.addButton).toBeVisible();
    await expect(agreements.sections).toHaveCount(1);
    await agreements.expectSavedAgreement(1, original);

    await agreements.addButton.click();
    await agreements.fillAgreement(update);
    await agreements.saveAgreement();
    await expect(agreements.sections).toHaveCount(2);
    await agreements.expectSavedAgreement(2, update);
  });

  await test.step('Update the first agreement with the second workbook row', async () => {
    await agreements.editButton(1).click();
    await expect(agreements.surveyPlanInput).toHaveValue(original.plan);
    await agreements.fillAgreement(update);
    await agreements.saveAgreement();
    await expect(agreements.sections).toHaveCount(2);
    await agreements.expectSavedAgreement(1, update);
  });

  await test.step('Delete the last agreement and verify the survivor', async () => {
    await agreements.deleteButton(2).click();
    await expect(agreements.confirmationTitle).toHaveText('Delete Agreement');
    await expect(agreements.confirmationMessage).toHaveText(
      /^You have selected to delete this Agreement\.\s+Do you want to proceed\?$/
    );
    await agreements.confirmButton.click();
    await expect(agreements.confirmationDialog).toBeHidden();
    await expect(agreements.sections).toHaveCount(1);
    await agreements.expectSavedAgreement(1, update);
  });

  await reopened.expectListed(dispositionFile);
});
