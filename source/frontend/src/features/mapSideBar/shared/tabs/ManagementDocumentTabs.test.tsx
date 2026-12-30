import Claims from '@/constants/claims';
import { mockManagementFileResponse } from '@/mocks/managementFiles.mock';
import { ApiGen_CodeTypes_ManagementFileStatusTypes as Status } from '@/models/api/generated/ApiGen_CodeTypes_ManagementFileStatusTypes';
import { toTypeCode } from '@/utils/formUtils';
import { cleanup, render, waitForEffects } from '@/utils/test-utils';

import ManagementDocumentsTab from './ManagementDocumentsTab';

const mockRetrieve = vi.fn();
const mockTypes = vi.fn();
vi.mock('@/features/documents/hooks/useDocumentRelationshipProvider', () => ({
  useDocumentRelationshipProvider: () => ({
    retrieveDocumentRelationship: mockRetrieve,
    retrieveDocumentRelationshipLoading: false,
    deleteDocumentRelationship: vi.fn(),
  }),
}));
vi.mock('@/features/documents/hooks/useDocumentProvider', () => ({
  useDocumentProvider: () => ({
    getDocumentRelationshipTypes: mockTypes,
    getDocumentTypes: mockTypes,
  }),
}));
vi.mock('@/features/documents/list/DocumentManagementListContainer', () => ({
  default: () => null,
}));
vi.mock('@/features/documents/documentUpload/DocumentUploadModal', () => ({
  DocumentUploadModal: () => null,
}));
vi.mock('@/features/documents/documentDetail/DocumentDetailModal', () => ({
  DocumentDetailModal: () => null,
}));
vi.mock('@/features/documents/list/DocumentFilter/DocumentFilterForm', () => ({
  DocumentFilterForm: () => null,
}));

describe('ManagementDocumentsTab permissions', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each([
    {
      scenario: 'allows uploads on an editable active file',
      canEdit: true,
      claim: true,
      status: Status.ACTIVE,
      visible: true,
    },
    {
      scenario: 'keeps the section visible but hides the action on a read-only file',
      canEdit: false,
      claim: true,
      status: Status.ACTIVE,
      visible: false,
    },
    {
      scenario: 'hides the action without the required claim',
      canEdit: true,
      claim: false,
      status: Status.ACTIVE,
      visible: false,
    },
    {
      scenario: 'hides the action on an archived file',
      canEdit: true,
      claim: true,
      status: Status.ARCHIVED,
      visible: false,
    },
  ])('$scenario', async ({ canEdit, claim, status, visible }) => {
    const managementFile = {
      ...mockManagementFileResponse(),
      id: 18,
      canEdit,
      fileStatusTypeCode: toTypeCode(status),
    };
    const claims = [Claims.MANAGEMENT_VIEW];
    if (claim) claims.push(Claims.DOCUMENT_ADD);
    mockRetrieve.mockResolvedValue([]);
    mockTypes.mockResolvedValue([]);
    const { getByTestId, queryByTestId } = render(
      <ManagementDocumentsTab managementFile={managementFile} />,
      { useMockAuthentication: true, claims },
    );
    await waitForEffects();
    expect(getByTestId('main-document-list')).toBeVisible();
    const action = queryByTestId('add-document-btn');
    if (visible) {
      expect(action).toBeVisible();
    } else {
      expect(action).not.toBeInTheDocument();
    }
  });
});
