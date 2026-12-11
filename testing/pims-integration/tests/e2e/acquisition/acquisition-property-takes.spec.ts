import {
  acquisitionTakeParcels,
  acquisitionTakes,
} from '../../../data/acquisition/acquisition-takes.data';
import { expect, test } from '../../../fixtures/acquisition.fixtures';

test.describe.configure({ timeout: 240_000 });

test('creates five takes across three Acquisition parcels, updates and deletes a take', async ({
  acquisitionFile,
  acquisitionTakesPage: takes,
  acquisitionPropertySelection: properties,
}) => {
  await properties.edit();
  await properties.addProperties(acquisitionTakeParcels.searches);
  await properties.save();
  const { identifiers } = acquisitionTakeParcels;
  for (const data of acquisitionTakes.slice(0, 5)) {
    await takes.openForProperty(data.property, identifiers[data.property]);
    await expect(takes.currentFileTakesHeading).toBeVisible();
    await expect(takes.otherFilesCount).toHaveText(/\d+/);
    await takes.addButton.click();
    await expect(takes.completionDateInput).toBeVisible();
    await takes.fillTake(data);
    await takes.saveButton.click();
    await takes.expectTake(takes.takeWithDescription(data.description), data);
  }

  const update = acquisitionTakes[5];
  await takes.reopenForProperty(acquisitionFile.url, update.property, identifiers[update.property]);
  await takes.editButton(update.index).click();
  await takes.fillTake(update);
  await takes.saveButton.click();
  const take = takes.takeWithDescription(update.description);
  await takes.expectTake(take, update);
  await takes.removeButton(take).click();
  await expect(takes.deleteDialog).toContainText('Are you sure you want to delete this item?');
  await takes.confirmDeleteButton.click();
  await expect(take).toHaveCount(0);
});
