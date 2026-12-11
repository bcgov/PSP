import { expect, test as base } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { acquisitionAgreements } from '../data/acquisition/acquisition-agreements.data';
import { acquisitionCompletion } from '../data/acquisition/acquisition-completion.data';
import { AcquisitionCreatePage } from '../pages/acquisition/acquisition-create.page';
import { AcquisitionListPage } from '../pages/acquisition/acquisition-list.page';
import { AcquisitionSummaryPage } from '../pages/acquisition/acquisition-summary.page';
import { AcquisitionTakesPage } from '../pages/acquisition/acquisition-takes.page';
import { FileDocumentsWorkflow } from '../pages/documents/file-documents-workflow';
import { ManagementPropertiesPage } from '../pages/management/management-properties.page';
import { FileNotesWorkflow } from '../pages/notes/file-notes-workflow';
import { generateFileName } from '../utils/utils';

type AcquisitionWithNoticeOfClaim = {
  fileName: string;
  receivedDate: string;
};

type AcquisitionFixtures = {
  acquisitionCreatePage: AcquisitionCreatePage;
  acquisitionListPage: AcquisitionListPage;
  acquisitionSummaryPage: AcquisitionSummaryPage;
  acquisitionWithNoticeOfClaim: AcquisitionWithNoticeOfClaim;
  acquisitionForAgreements: { fileName: string; url: string };
  acquisitionWithFourAgreements: { fileName: string; url: string };
  acquisitionCompletionRow: 20 | 21;
  acquisitionForCompletion: string;
  acquisitionFileLabel: 'Takes' | 'Digital Documents' | 'Checklist' | 'Notes';
  acquisitionFile: { fileName: string; url: string };
  acquisitionDocumentsWorkflow: FileDocumentsWorkflow;
  acquisitionNotesWorkflow: FileNotesWorkflow;
  acquisitionTakesPage: AcquisitionTakesPage;
  acquisitionPropertySelection: ManagementPropertiesPage;
};

async function createConsensualAcquisition(
  createPage: AcquisitionCreatePage,
  summaryPage: AcquisitionSummaryPage,
  { fileName, region, receivedDate }: { fileName: string; region?: string; receivedDate?: string }
) {
  await createPage.goto();
  await createPage.setFileNameInput(fileName);
  await createPage.selectAcquisitionType('CONSEN');
  await createPage.selectRegion(region);
  if (receivedDate !== undefined) {
    await createPage.setNoticeOfClaimReceivedDate(receivedDate);
  }

  const [response] = await Promise.all([
    createPage.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/acquisitionfiles\/?$/i.test(new URL(response.url()).pathname)
    ),
    createPage.confirmButtonClick(),
  ]);

  if (!response.ok()) {
    throw new Error(
      `Acquisition creation failed: ${response.status()} ${response.url()}\n${await response.text()}`
    );
  }

  await summaryPage.fileDetailsTab.waitFor({ state: 'visible', timeout: 15_000 });
}

export const test = base.extend<AcquisitionFixtures>({
  acquisitionCreatePage: async ({ page }, use) => {
    const acquisitionCreatePage = new AcquisitionCreatePage(page);

    await use(acquisitionCreatePage);
  },

  acquisitionSummaryPage: async ({ page }, use) => {
    const acquisitionSummaryPage = new AcquisitionSummaryPage(page);

    await use(acquisitionSummaryPage);
  },

  acquisitionListPage: async ({ page }, use) => {
    await use(new AcquisitionListPage(page));
  },

  acquisitionCompletionRow: [20, { option: true }],

  acquisitionForCompletion: async (
    { page, acquisitionCreatePage, acquisitionSummaryPage, acquisitionCompletionRow },
    use
  ) => {
    const fileName = `${acquisitionCompletion.files[acquisitionCompletionRow]} ${randomUUID().slice(0, 8)}`;
    await createConsensualAcquisition(acquisitionCreatePage, acquisitionSummaryPage, {
      fileName,
      region: acquisitionCompletion.region,
    });
    await expect(page).toHaveURL(/\/acquisition\/\d+$/);
    await use(page.url());
  },

  acquisitionFileLabel: ['Takes', { option: true }],

  acquisitionFile: async (
    { page, acquisitionCreatePage, acquisitionSummaryPage, acquisitionFileLabel },
    use
  ) => {
    const fileName = `Automated Acquisition File - ${acquisitionFileLabel} ${randomUUID().slice(0, 8)}`;
    await createConsensualAcquisition(acquisitionCreatePage, acquisitionSummaryPage, {
      fileName,
      region: 'South Coast Region',
    });
    await expect(page).toHaveURL(/\/acquisition\/\d+$/);
    await use({ fileName, url: page.url() });
  },

  acquisitionDocumentsWorkflow: async ({ page }, use) => {
    await use(new FileDocumentsWorkflow(page));
  },

  acquisitionNotesWorkflow: async ({ page }, use) => {
    await use(new FileNotesWorkflow(page));
  },

  acquisitionTakesPage: async ({ page }, use) => {
    await use(new AcquisitionTakesPage(page));
  },

  acquisitionPropertySelection: async ({ page }, use) => {
    await use(new ManagementPropertiesPage(page));
  },

  acquisitionForAgreements: async (
    { page, acquisitionCreatePage, acquisitionSummaryPage },
    use
  ) => {
    const fileName = `${generateFileName('Automated Acquisition File - Agreements')}-${randomUUID().slice(0, 8)}`;
    await createConsensualAcquisition(acquisitionCreatePage, acquisitionSummaryPage, {
      fileName,
      region: 'South Coast Region',
    });
    await expect(page).toHaveURL(/\/acquisition\/\d+$/);
    await use({ fileName, url: page.url() });
  },

  acquisitionWithFourAgreements: async (
    { acquisitionForAgreements, acquisitionSummaryPage },
    use
  ) => {
    await acquisitionSummaryPage.openAgreements();
    const { agreements } = acquisitionSummaryPage;
    for (const [index, agreement] of acquisitionAgreements.slice(0, 4).entries()) {
      await agreements.addButton.click();
      await agreements.fillAgreement(agreement);
      await agreements.saveAgreement();
      await expect(agreements.sections).toHaveCount(index + 1);
    }
    await use(acquisitionForAgreements);
  },

  acquisitionWithNoticeOfClaim: async ({ acquisitionCreatePage, acquisitionSummaryPage }, use) => {
    const receivedDate = 'Aug 15, 2026';
    const fileName = generateFileName('Acquisition');

    await createConsensualAcquisition(acquisitionCreatePage, acquisitionSummaryPage, {
      fileName,
      receivedDate,
    });

    await use({
      fileName,
      receivedDate,
    });
  },
});

export { expect };
