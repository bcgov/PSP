import {
  dispositionRecord,
  dispositionTeam,
  requireDispositionParcel,
} from '../../../data/disposition/disposition.data';
import { dispositionSales } from '../../../data/disposition/disposition-sale.data';
import { expect, test } from '../../../fixtures/disposition.fixtures';

test.describe('Property links', () => {
  test.use({ dispositionWorkbookRow: 5 });
  test.describe.configure({ timeout: 180_000 });

  test('adds and replaces Disposition File property links', async ({
    dispositionFile: data,
    dispositionPage: file,
    dispositionPropertiesPage: props,
  }) => {
    await props.edit();
    await props.add('Plan #', { planNumber: 'NWP56954' }, 1);
    await props.add('Historical File #', { historical: '123-456999' }, 0, 'pims');
    await props.add('POI Name', { name: 'Prince George' });
    await props.save();

    for (const [index, value] of [
      '005-565-405',
      '015-069-940',
      '52.308056, -131.339444',
    ].entries()) {
      await expect(props.propertyLink(index)).toContainText(value);
    }
    await props.edit();
    await props.add('Lat/Long', {
      'coordinates.latitude.degrees': '49',
      'coordinates.latitude.minutes': '15',
      'coordinates.latitude.seconds': '51.6',
      'coordinates.latitude.direction': 'N',
      'coordinates.longitude.degrees': '123',
      'coordinates.longitude.minutes': '10',
      'coordinates.longitude.seconds': '22.4',
      'coordinates.longitude.direction': 'W',
    });
    await expect(props.propertiesInFile).toHaveCount(4);
    await props.propertiesInFile.last().click();
    await expect(props.propertiesInFile).toHaveCount(3);
    await props.save();
    await props.propertyLink(0).click();
    await expect(props.propertyLink(0)).toContainText('005-565-405');
    const editablePid = requireDispositionParcel('PIMS_DISPOSITION_TEST_EDIT_PID');
    await props.edit();
    await props.add('PID', { pid: editablePid });
    await props.save();
    const ownedParcel = props.propertyLink(3);
    await expect(ownedParcel).toContainText(editablePid);
    await ownedParcel.click();
    await props.editParcelDetails();
    await file.expectListed(data);
  });
});

test.describe('Main path and property disposal', () => {
  test('completes a Disposition File and verifies its test-owned parcel is disposed', async ({
    page,
    dispositionPage: file,
    dispositionPropertiesPage: props,
    dispositionSalesPage: sales,
  }) => {
    test.setTimeout(240_000);
    const pid = requireDispositionParcel('PIMS_DISPOSITION_TEST_OWNED_PID');
    const data = dispositionRecord(13);
    await file.create(data);
    await props.edit();
    await props.add('PID', { pid });
    await props.save();
    await expect(props.propertyLink(0)).toContainText(pid);
    await sales.populate(dispositionSales[13]);
    await file.edit();
    await file.fillDetails(data);
    await file.fillTeam(dispositionTeam.slice(7));
    await file.save.click();
    const complete = file.dialog.filter({
      hasText: 'You are completing this Disposition File with owned PIMS inventory properties.',
    });
    await expect(complete).toContainText(
      'All properties will be removed from the PIMS inventory (any Other Interests will remain).'
    );
    await complete.getByTestId('ok-modal-button').click();
    await expect(page.getByText('COMPLETE', { exact: true })).toBeVisible();

    await page.goto('/properties/list');
    await page.getByPlaceholder('Select ownership status').click();
    await page.getByText('Disposed', { exact: true }).click();
    await page.locator('#input-searchBy').selectOption({ label: 'PID' });
    await page.getByPlaceholder('Enter a PID').fill(pid);
    await page.locator('#search-button').click();
    const rows = page.getByTestId('propertiesTable').locator('.tbody').getByRole('row');
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(pid);
    await expect(rows.first()).toContainText('Disposed');
  });
});
