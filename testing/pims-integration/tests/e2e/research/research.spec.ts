import test, { expect } from '@playwright/test';
import { ResearchCreatePage } from '../../../pages/research/research-create.page';
import { ResearchViewFileDetails } from '../../../pages/research/research-view-file-details.page';
import { NotesListPage } from '../../../pages/notes/notes-list.page';
import { ResearchImprovementsPage } from '../../../pages/research/research-improvements-page';
import { expectResearchListEntry, researchName } from '../../../fixtures/research-workflow';
import { formatApiDate } from '../../../utils/utils';

test.describe('Research Files feature', () => {
  test('creates and updates research file details', async ({ page }) => {
    test.setTimeout(120_000);
    const create = new ResearchCreatePage(page);
    const details = new ResearchViewFileDetails(page);
    const name = researchName('Details');
    const updatedName = researchName('Updated details');

    await create.create(name);
    await expect(page.getByTestId('form-title')).toContainText('Research');
    await expect(details.fieldValue('File #:')).toHaveText(/\S/);
    await expect(details.fieldValue('File name:')).toHaveText(name);
    await expect(page.getByText('MOTT region:', { exact: true })).toBeVisible();
    await expect(page.getByText('Ministry district:', { exact: true })).toBeVisible();
    await expect(details.fieldValue('Expropriation?')).toHaveText('No');
    await expect(details.fieldValue('Research completed on')).toHaveText('not complete');
    await expect(page.getByTestId('menu-item-summary')).toBeVisible();
    await expect(page.getByTitle('Change properties')).toBeVisible();
    await expect(details.researchDocumentTab).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Notes' })).toBeVisible();

    const inputs = {
      roadName: 'The Automated Road',
      roadAlias: 'The Automated Happy Path',
      requestDescription: 'Automation Test - Description for complete Research File request',
      researchResult: 'Automation Test - Description for the Result of the Research File request',
      expropriationNotes: 'Automation Test - Expropriation Notes',
    };
    const save = page.getByTestId('save-button');
    const cancel = page.getByTestId('cancel-button');
    const dialog = page.getByRole('dialog');
    const purpose = page.locator('#purpose-selector');
    const projects = [
      '5502867 Rapid Bus Transit Pullouts',
      '5511016 Salmon Slough Bridge',
      '5511920 Henderson Road - Chalmers',
    ];

    await details.researchEditButton.click();
    for (const [field, value] of Object.entries(inputs)) {
      await page.locator(`#input-${field}`).fill(value);
    }
    const addProjects = async (names: string[]) => {
      for (const project of names) {
        await page.getByTestId('add-project').click();
        await page
          .getByPlaceholder('Type to search for a Project')
          .last()
          .fill(project.split(' ')[0]);
        await page
          .getByRole('option')
          .filter({ hasText: project.split(' ')[0] })
          .click();
      }
    };
    await addProjects(projects);
    for (const option of ['Acquisition', 'General Enquiry']) {
      await purpose.locator('input').fill(option);
      await purpose.getByText(option, { exact: true }).last().click();
    }
    await page
      .locator('#input-requestSourceTypeCode')
      .selectOption({ label: 'Public Enquiry (non-FOI)' });
    await page.locator('#datepicker-requestDate').fill('Mar 05, 2022');
    await page.locator('#datepicker-requestDate').press('Tab');
    await page.locator('#datepicker-researchCompletionDate').fill('Mar 11, 2022');
    await page.locator('#datepicker-researchCompletionDate').press('Tab');
    const requester = 'Devin Smith';
    await page.getByTitle('Select Contact').click();
    await dialog.getByPlaceholder('Name', { exact: true }).fill(requester);
    await dialog.locator('#search-button').click();
    const contact = dialog
      .getByTestId('contactsTable')
      .getByRole('row')
      .filter({ has: page.getByRole('cell', { name: requester, exact: true }) })
      .first();
    await contact.getByRole('radio').check();
    await dialog.getByTestId('ok-modal-button').click();
    await page.locator('#input-true').check();
    await save.click();

    await expect(details.researchEditButton).toBeVisible();
    await expect(details.fieldValue('Ministry project').locator(':scope > div')).toHaveText(
      projects
    );
    await expect(details.fieldValue('Road name')).toHaveText(inputs.roadName);
    await expect(details.fieldValue('Road alias')).toHaveText(inputs.roadAlias);
    await expect(details.fieldValue('Research purpose')).toContainText('Acquisition');
    await expect(details.fieldValue('Research purpose')).toContainText('General Enquiry');
    await expect(details.fieldValue('Request date')).toHaveText(formatApiDate('2022-03-05'));
    await expect(details.fieldValue('Research completed on')).toHaveText(
      formatApiDate('2022-03-11')
    );
    await expect(details.fieldValue('Source of request')).toHaveText('Public Enquiry (non-FOI)');
    await expect(details.fieldValue('Requester')).toHaveText(requester);
    await expect(details.fieldValue('Expropriation?')).toHaveText('Yes');
    await expect(page.getByTestId('request-description')).toContainText(inputs.requestDescription);
    await expect(page.getByTestId('research-result')).toContainText(inputs.researchResult);
    await expect(page.getByTestId('expropriation-notes')).toContainText(inputs.expropriationNotes);

    const newProjects = ['5511183 Gurney Road: Cutlas Lake', '5511325 Secret Cove to Earls Cove'];
    const editDetails = async () => {
      await details.researchEditButton.click();
      await page.locator('#input-name').fill(updatedName);
      for (let index = 0; index < projects.length; index++) {
        await page.getByTestId('remove-button').first().click();
      }
      await addProjects(newProjects);
      await purpose.locator('input').fill('Tenure Clean-Up');
      await purpose.getByText('Tenure Clean-Up', { exact: true }).last().click();
      await page.locator('#input-roadAlias').fill('Edited Automation Path');
      await page
        .locator('#input-requestDescription')
        .fill("Automation Test - Edition of a Research File's request");
      await page.locator('#datepicker-researchCompletionDate').fill('Mar 31, 2022');
      await page.locator('#datepicker-researchCompletionDate').press('Tab');
      await page.locator('#input-false').check();
      await page
        .locator('#input-expropriationNotes')
        .fill('Automation Test - Editing Expropriation Notes');
      await page.locator('#input-statusTypeCode').selectOption({ label: 'Archived' });
    };
    await editDetails();
    await cancel.click();
    await dialog.getByTestId('ok-modal-button').click();
    await expect(details.fieldValue('File name:')).toHaveText(name);
    await expect(details.fieldValue('Road alias')).toHaveText(inputs.roadAlias);

    await editDetails();
    await save.click();
    await expect(dialog).toContainText('Confirm status change');
    await expect(dialog).toContainText('only the administrator can turn it back on');
    await expect(dialog).toContainText('Do you want to acknowledge and proceed?');
    await dialog.getByRole('button', { name: 'Yes', exact: true }).click();
    await expect(details.fieldValue('File name:')).toHaveText(updatedName);
    await expect(details.fieldValue('Road alias')).toHaveText('Edited Automation Path');
    await expect(details.fieldValue('Ministry project').locator(':scope > div')).toHaveText(
      newProjects
    );
    await expect(details.fieldValue('Research purpose')).toContainText('Tenure Clean-Up');
    await expect(details.fieldValue('Research completed on')).toHaveText(
      formatApiDate('2022-03-31')
    );
    await expect(page.getByTestId('request-description')).toContainText(
      "Automation Test - Edition of a Research File's request"
    );
    await expect(page.getByTestId('expropriation-notes')).toContainText(
      'Automation Test - Editing Expropriation Notes'
    );
    await expect(details.fieldValue('Expropriation?')).toHaveText('No');
    await new NotesListPage(page).navigateNotesTab();
    await expect(
      page.getByText('Research File status changed from Active to Archived')
    ).toBeVisible();
    await expectResearchListEntry(page, updatedName, 'Archived');
  });

  test('creates, edits, paginates and deletes research notes', async ({ page }) => {
    test.setTimeout(120_000);
    const name = researchName('Notes');
    await new ResearchCreatePage(page).create(name);
    const improvements = new ResearchImprovementsPage(page);
    await improvements.improvementTabClick();
    await expect(improvements.reseachImprovementsInstructions).toBeVisible();

    const notes = new NotesListPage(page);
    await notes.navigateNotesTab();
    await expect(notes.noteListColumn).toHaveText('Note');
    await expect(notes.noteListCreateDateColumn).toBeVisible();
    await expect(notes.noteListUpdatedColumn).toBeVisible();
    await expect(notes.noteListActionsColumn).toHaveText('Actions');

    const dialog = page.getByRole('dialog');
    const text = dialog.getByTestId('note-field');
    const firstNote = 'Automation Functional Testing - Note 1';
    const editedNote = `${firstNote} edited to test notes from research file is working successfully.`;
    const row = (note: string) =>
      notes.noteListTable.getByRole('row').filter({ has: page.getByText(note, { exact: true }) });
    await notes.addNoteButton.click();
    await text.fill(firstNote);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await dialog
      .filter({ hasText: 'Do you want to proceed?' })
      .getByTestId('ok-modal-button')
      .click();
    await expect(dialog).toBeHidden();
    await expect(row(firstNote)).toHaveCount(0);

    for (let number = 1; number <= 12; number++) {
      await notes.addNoteButton.click();
      await text.fill(`Automation Functional Testing - Note ${number}`);
      await dialog.getByRole('button', { name: 'Save' }).click();
      await expect(dialog).toBeHidden();
    }

    const pageSize = notes.noteListTable.getByTestId('input-page-size');
    await pageSize.click();
    await page.getByTitle('menu-item-20', { exact: true }).click();
    await row(firstNote).getByTitle('View Note').click();
    await dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await text.fill(editedNote);
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await dialog
      .filter({ hasText: 'Do you want to proceed?' })
      .getByTestId('ok-modal-button')
      .click();
    await expect(dialog).toBeHidden();
    await expect(row(firstNote)).toBeVisible();

    await row(firstNote).getByTitle('View Note').click();
    await dialog.getByRole('button', { name: 'edit', exact: true }).click();
    await text.fill(editedNote);
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(row(editedNote)).toBeVisible();
    await row(editedNote).getByTitle('Delete Note').click();
    await dialog.getByTestId('ok-modal-button').click();
    await expect(row(editedNote)).toHaveCount(0);

    for (const size of [5, 10]) {
      await pageSize.click();
      await page.getByTitle(`menu-item-${size}`, { exact: true }).click();
      await expect(notes.noteListTable.locator('.tbody .tr-wrapper')).toHaveCount(size);
    }
    await expectResearchListEntry(page, name);
  });
});
