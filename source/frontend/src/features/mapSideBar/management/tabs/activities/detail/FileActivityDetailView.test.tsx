import { render, screen } from '@/utils/test-utils';
import { vi } from 'vitest';

import { ApiGen_Concepts_ManagementActivity } from '@/models/api/generated/ApiGen_Concepts_ManagementActivity';

import {
  FileActivityDetailView,
  IFileActivityDetailViewProps,
} from './FileActivityDetailView';

vi.mock('@/hooks/useKeycloakWrapper', () => ({
  default: () => ({
    hasClaim: () => true,
  }),
}));

vi.mock('@/features/mapSideBar/shared/sidebarPathGenerator', () => ({
  default: () => ({
    editDetail: vi.fn(),
  }),
}));

vi.mock('@/components/filePropertiesTable/FilePropertiesTable', () => ({
  default: () => null,
}));

vi.mock(
  '@/features/mapSideBar/property/tabs/propertyDetailsManagement/activity/detail/ActivityDetailSubView',
  () => ({
    default: () => null,
  }),
);

vi.mock(
  '@/features/mapSideBar/property/tabs/propertyDetailsManagement/activity/detail/ActivityDetailInvoiceTotalsView',
  () => ({
    default: () => null,
  }),
);

vi.mock('@/features/documents/list/DocumentActivityListContainer', () => ({
  default: () => null,
}));

vi.mock('@/features/documents/list/DocumentListContainer', () => ({
  default: ({ disableAdd, canEdit }) => (
    <>
      {!disableAdd && <button>Add a Management Document</button>}
      {canEdit && <button>Edit Document</button>}
    </>
  ),
}));

vi.mock('react-visibility-sensor', () => ({
  default: ({ children }: React.PropsWithChildren) => children,
}));

describe('FileActivityDetailView', () => {
  const setup = (props: Partial<IFileActivityDetailViewProps> = {}) => {
    const defaultProps: IFileActivityDetailViewProps = {
      managementId: 1,
      activity: {
        id: 1,
        activityProperties: [],
        invoices: [],
      } as ApiGen_Concepts_ManagementActivity,
      loading: false,
      show: true,
      canEditActivity: true,
      canEditDocuments: true,
      onClose: vi.fn(),
      setShow: vi.fn(),
    };

    return render(
      <FileActivityDetailView {...defaultProps} {...props} />,
    );
  };

  it('displays edit actions when the file is editable', () => {
    setup();

    expect(
      screen.getByTitle('Edit File Property Activity'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Add a Management Document',
      }),
    ).toBeInTheDocument();
  });

  it('hides edit actions when the file is read-only', () => {
    setup({
      canEditActivity: false,
      canEditDocuments: false,
    });

    expect(
      screen.queryByTitle('Edit File Property Activity'),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Add a Management Document',
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Edit Document',
      }),
    ).not.toBeInTheDocument();
  });
});