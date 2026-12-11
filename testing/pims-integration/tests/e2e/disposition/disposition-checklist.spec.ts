import { dispositionChecklistStatuses } from '../../../data/disposition/disposition-checklist.data';
import { expect, test } from '../../../fixtures/disposition.fixtures';

test.use({ dispositionWorkbookRow: 7 });

test('edits and persists the Disposition checklist', async ({
  dispositionFile,
  dispositionPage,
}) => {
  await dispositionPage.openChecklist();
  await dispositionPage.editChecklistButton.click();
  await dispositionPage.fillChecklist(dispositionChecklistStatuses);
  await dispositionPage.save.click();

  await expect(dispositionPage.editChecklistButton).toBeVisible();
  await expect(dispositionPage.checklistUpdatedMessage).toBeVisible();
  await dispositionPage.editChecklistButton.click();
  await dispositionPage.expectSelectedChecklistStatuses(dispositionChecklistStatuses);
  await dispositionPage.expectListed(dispositionFile);
});
