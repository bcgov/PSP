import { expect, Locator, Page } from '@playwright/test';
import { DispositionData, dispositionTeam } from '../../data/disposition/disposition.data';
import { AgreementComponent } from '../agreements/agreement.component';
import { PagedTable } from '../layout/paged-table';
import { MapViewPage } from '../map-view.page';

const selectors = [
  ['dispositionStatusTypeCode', 'category', 'Disposition status'],
  ['dispositionTypeCode', 'type', 'Disposition type'],
  ['regionCode', 'region', 'Ministry region'],
] as const;
const optionalSelects = [
  ['fundingTypeCode', 'funding', 'Funding'],
  ['initiatingDocumentTypeCode', 'document', 'Initiating document'],
  ['physicalFileStatusTypeCode', 'physicalStatus', 'Physical file status'],
  ['initiatingBranchTypeCode', 'branch', 'Initiating branch'],
] as const;
const optionalFields = [
  ['referenceNumber', 'reference', 'Reference number'],
  ['dispositionTypeOther', 'otherType', 'Other (disposition type)'],
  ['initiatingDocumentTypeOther', 'otherDocument', 'Other (initiating document)'],
] as const;
const dates = [
  ['assignedDate', 'assigned', 'Assigned date'],
  ['completionDate', 'completed', 'Disposition completed date'],
  ['initiatingDocumentDate', 'documentDate', 'Initiating document date'],
] as const;

export function formatDispositionDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value));
}

export class DispositionPage {
  readonly agreementsTab: Locator;
  readonly agreements: AgreementComponent;
  readonly checklistTab: Locator;
  readonly editChecklistButton: Locator;
  readonly checklistItems: Locator;
  readonly checklistUpdatedMessage: Locator;
  readonly dialogMessage: Locator;
  readonly cancelButton: Locator;
  readonly listHeading: Locator;
  readonly listSearchBy: Locator;
  readonly listTeamProfile: Locator;
  readonly listTeamMember: Locator;
  readonly listDispositionStatus: Locator;
  readonly listDispositionType: Locator;
  readonly listFileStatus: Locator;
  readonly listPid: Locator;
  readonly save = this.page.getByTestId('save-button');
  readonly dialog = this.page.getByRole('dialog');
  readonly table = new PagedTable(this.page, this.page.getByTestId('dispositionFilesTable'));
  readonly search = this.page.locator('#search-button');
  readonly reset = this.page.getByTestId('reset-button');
  readonly listName = this.page.getByPlaceholder(
    'Disposition file number or name or reference number'
  );

  constructor(readonly page: Page) {
    this.agreementsTab = page.getByRole('tab', { name: 'Agreements', exact: true });
    this.agreements = new AgreementComponent(page);
    this.checklistTab = page.getByRole('tab', { name: 'Checklist', exact: true });
    this.editChecklistButton = page.getByTitle('Edit checklist', { exact: true });
    this.checklistItems = page.locator('select[name^="checklistSections"][name$=".statusType"]');
    this.checklistUpdatedMessage = page.getByText(/This checklist was last updated/);
    this.dialogMessage = this.dialog.locator('.modal-body');
    this.cancelButton = page.getByRole('button', { name: 'Cancel', exact: true });
    this.listHeading = page.getByRole('heading', { name: /Disposition Files/ });
    this.listSearchBy = page.locator('#input-searchBy');
    this.listTeamProfile = page.locator('#input-dispositionTeamMemberProfileTypeCode');
    this.listTeamMember = page.getByRole('combobox', { name: 'Team Member' });
    this.listDispositionStatus = page.locator('#input-dispositionStatusCode');
    this.listDispositionType = page.locator('#input-dispositionTypeCode');
    this.listFileStatus = page.locator('#input-dispositionFileStatusCode');
    this.listPid = page.getByPlaceholder('Enter a PID');
  }

  async openAgreements() {
    await this.agreementsTab.click();
    await this.agreements.heading.waitFor({ state: 'visible' });
  }

  async openChecklist() {
    await this.checklistTab.click();
    await this.editChecklistButton.waitFor({ state: 'visible' });
  }

  async fillChecklist(statuses: readonly string[]) {
    await expect(this.checklistItems).toHaveCount(statuses.length);
    for (const [index, status] of statuses.entries()) {
      await this.checklistItems.nth(index).selectOption({ label: status });
    }
  }

  async expectSelectedChecklistStatuses(statuses: readonly string[]) {
    await expect(this.checklistItems).toHaveCount(statuses.length);
    for (const [index, status] of statuses.entries()) {
      await expect(this.checklistItems.nth(index).locator('option:checked')).toHaveText(status);
    }
  }

  async create(data: DispositionData) {
    await this.page.goto('/mapview/sidebar/disposition/new');
    await this.expectCreateForm();
    await this.fillMinimum(data);
    await this.save.click();
    await expect(this.page).toHaveURL(/\/disposition\/\d+$/);
    await expect(this.page.getByRole('tab', { name: 'File Details', exact: true })).toBeVisible();
  }

  async openCreateFromParcel(map: MapViewPage, pid: string) {
    await map.goto();
    await map.searchPropertiesPanelToggle();
    const panel = map.searchPropertiesPanel;
    await panel.locator('#input-searchBy').selectOption({ label: 'PID' });
    await panel.locator('#input-pid').fill(pid);
    await panel.locator('#search-button').click();
    const result = panel
      .getByTestId('pmbc-search-results-section')
      .getByTestId('search-property-0');
    await result.hover();
    await result.getByRole('button', { name: 'More options', exact: true }).click();
    await result.getByRole('button', { name: /Create Disposition/ }).click();
    await this.expectCreateForm();
  }

  async expectCreateForm() {
    for (const title of ['Project', 'Schedule', 'Disposition Details', 'Disposition Team']) {
      await expect(this.page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
    for (const [field, , label] of [...selectors, ...optionalSelects.slice(0, 4)]) {
      await expect(this.input(field)).toBeVisible();
      await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
    }
    for (const [field, label] of [
      ['fileName', 'Disposition file name'],
      ['referenceNumber', 'Reference number'],
    ]) {
      await expect(this.input(field)).toBeVisible();
      await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
    }
    for (const [field, , label] of [dates[0], dates[2]]) {
      await expect(this.page.locator(`#datepicker-${field}`)).toBeVisible();
      await expect(this.page.getByText(`${label}:`, { exact: true })).toBeVisible();
    }
    await expect(this.page.getByPlaceholder('Type to search for a Project')).toBeVisible();
    await expect(this.page.getByText('Ministry project:', { exact: true })).toBeVisible();
    await expect(this.page.getByTestId('add-team-member')).toBeVisible();
  }

  async fillMinimum(data: DispositionData) {
    await this.input('fileName').fill(data.name);
    for (const [field, key] of selectors) {
      await this.input(field).selectOption({ label: data[key] });
    }
    if (data.otherType) {
      await this.input('dispositionTypeOther').fill(data.otherType);
    }
  }

  async edit() {
    await this.page.getByRole('tab', { name: 'File Details', exact: true }).click();
    await this.page.getByTitle('Edit disposition file', { exact: true }).click();
  }

  async fillDetails(data: DispositionData) {
    await this.fillMinimum(data);
    await this.input('fileStatusTypeCode').selectOption({ label: data.status });
    if (data.project) {
      const [code] = data.project.split(' ');
      const description = data.project.slice(code.length + 1);
      await this.page.getByPlaceholder('Type to search for a Project').fill(code);
      await this.page.getByRole('option').filter({ hasText: description }).click();
    }
    if (data.product) {
      await this.input('productId').selectOption({ label: data.product });
    }
    for (const [field, key] of optionalSelects) {
      const value = data[key];
      if (value) {
        await this.input(field).selectOption({ label: value });
      }
    }
    for (const [field, key] of optionalFields) {
      const value = data[key];
      if (value) {
        await this.input(field).fill(value);
      }
    }
    for (const [field, key] of dates) {
      const value = data[key];
      if (value) {
        await this.fillDate(field, value);
      }
    }
  }

  async fillDate(field: string, value: string) {
    const input = this.page.locator(`[id="datepicker-${field}"]`);
    await input.fill(formatDispositionDate(value));
    await input.press('Tab');
  }

  async selectContact(scope: Locator, name: string, kind: string | null) {
    await scope.getByTitle('Select Contact', { exact: true }).click();
    await this.dialog.getByPlaceholder('Name', { exact: true }).fill(name);
    const label = kind === 'Organization' ? 'Organizations' : 'Individuals';
    const category = this.dialog.getByLabel(label, { exact: true });
    if (await category.isVisible()) {
      await category.check();
    }
    await this.dialog.getByTestId('contact-filter-search').click();
    const row = this.dialog
      .getByTestId('contactsTable')
      .getByRole('row')
      .filter({
        has: this.page.getByText(name, { exact: true }),
      });
    await row.getByRole('radio').check();
    await this.dialog.getByTestId('ok-modal-button').click();
  }

  async fillTeam(members: typeof dispositionTeam, removeCount = 0) {
    for (let index = 0; index < removeCount; index++) {
      await this.page.getByTestId('team.0.remove-button').click();
      await expect(this.dialog).toContainText('Do you wish to remove this team member?');
      await this.dialog.getByTestId('ok-modal-button').click();
    }
    for (const [index, member] of members.entries()) {
      await this.page.getByTestId('add-team-member').click();
      const row = this.page.getByTestId(`teamMemberRow[${index}]`);
      await row.getByTestId('select-profile').selectOption({ label: member.role });
      await this.selectContact(row, member.name, member.kind);
      if (member.primary && member.primary !== 'No contacts available') {
        await this.input(`team.${index}.primaryContactId`).selectOption({ label: member.primary });
      }
    }
  }

  async expectTeam(members: typeof dispositionTeam) {
    const team = this.page.locator('.form-section').filter({
      has: this.page.getByRole('heading', { name: 'Disposition Team', exact: true }),
    });
    for (const member of members) {
      const value = team
        .getByText(`${member.role}:`, { exact: true })
        .locator('xpath=../following-sibling::div');
      await expect(value.getByRole('link', { name: member.name, exact: true })).toBeVisible();
      if (member.primary) {
        await expect(team.getByText(member.primary, { exact: true }).first()).toBeVisible();
      }
    }
  }

  async expectDetails(data: DispositionData) {
    await expect(this.page.getByTestId('form-title')).toBeVisible();
    for (const [label, value] of [
      ['Disposition file name', data.name],
      ['Status', data.status],
      ...[...selectors, ...optionalSelects, ...optionalFields].map(([, key, label]) => [
        label,
        data[key],
      ]),
    ]) {
      if (value) {
        await expect(this.value(label!)).toHaveText(value);
      }
    }
    for (const [, key, label] of dates) {
      const date = data[key];
      if (date) {
        await expect(this.value(label)).toHaveText(formatDispositionDate(date));
      }
    }
    if (data.project) {
      await expect(this.page.getByTestId('dsp-project')).toHaveText(
        data.project.replace(' ', ' - ')
      );
    }
    if (data.product) {
      await expect(this.page.getByTestId('dsp-product')).toHaveText(data.product);
    }
    for (const label of ['Created:', 'Updated:']) {
      await expect(
        this.page
          .getByText(label, { exact: true })
          .locator('..')
          .getByTestId('tooltip-icon-userNameTooltip')
      ).toHaveText(/\S/);
    }
  }

  async openList() {
    await this.page.goto('/disposition/list');
  }

  async expectListed(data: DispositionData) {
    await this.openList();
    await this.listName.fill(data.name);
    await this.search.click();
    await expect(this.table.rows.getByRole('cell', { name: data.name, exact: true })).toBeVisible();
  }

  async reopenFromList(data: DispositionData) {
    await this.expectListed(data);
    const row = this.table.rows.filter({
      has: this.page.getByRole('cell', { name: data.name, exact: true }),
    });
    const [filePage] = await Promise.all([
      this.page.waitForEvent('popup'),
      row.getByRole('cell').first().getByRole('link').click(),
    ]);
    return new DispositionPage(filePage);
  }

  value(label: string) {
    return this.page
      .getByText(`${label}:`, { exact: true })
      .locator('xpath=../following-sibling::div');
  }

  input(field: string) {
    return this.page.locator(`[id="input-${field}"]`);
  }

  validationMessage(message: string) {
    return this.page.getByText(message, { exact: true });
  }
}
