import {
  acquisitionDocuments,
  acquisitionDocumentUpdate,
} from '../../../data/shared/file-document-cases.data';
import { expect, test } from '../../../fixtures/acquisition.fixtures';

test.use({ acquisitionFileLabel: 'Digital Documents' });
test.describe.configure({ timeout: 300_000 });

test('uploads and edits Acquisition File workbook documents', async ({
  acquisitionFile,
  acquisitionListPage,
  acquisitionSummaryPage,
  acquisitionDocumentsWorkflow: documents,
}) => {
  await acquisitionSummaryPage.documentsTab.click();
  await documents.expectListControls();
  const names = await documents.uploadAndVerify(acquisitionDocuments);
  await documents.editAndRemove(
    names[0],
    acquisitionDocuments[0],
    acquisitionDocumentUpdate,
    'Appraisals from Van'
  );

  await acquisitionListPage.goto();
  await acquisitionListPage.searchByName(acquisitionFile.fileName);
  await expect(acquisitionListPage.fileRow(acquisitionFile.fileName)).toBeVisible();
});
