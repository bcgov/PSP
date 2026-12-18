import { fireEvent } from '@testing-library/react';

import Claims from '@/constants/claims';
import { PropertyManagementActivityStatusTypes as ActivityStatus } from '@/constants/propertyMgmtActivityStatusTypes';
import { mockManagementFileResponse } from '@/mocks/managementFiles.mock';
import { cleanup, render } from '@/utils/test-utils';

import ManagementStatusUpdateSolver from '../../fileDetails/detail/ManagementStatusUpdateSolver';
import ManagementFileActivitiesListContainer from './ManagementFileActivitiesListContainer';
import ManagementFileActivitiesListView from './ManagementFileActivitiesListView';

const mockGetActivities = vi.fn();
const mockDeleteActivity = vi.fn();
const mockShowDetail = vi.fn();

vi.mock('@/hooks/repositories/useManagementActivityRepository', () => ({
  useManagementActivityRepository: () => ({
    getManagementActivities: { execute: mockGetActivities, loading: false },
    deleteManagementActivity: { execute: mockDeleteActivity, loading: false },
  }),
}));

vi.mock('@/features/mapSideBar/shared/sidebarPathGenerator', () => ({
  default: () => ({ showDetail: mockShowDetail }),
}));

describe('ManagementFileActivitiesListContainer', () => {
  const fileId = 18;
  const activityId = 42;
  const viewId = `activity-view-${activityId}`;
  const deleteId = `activity-delete-${activityId}`;

  const setup = async ({
    canEdit = true,
    statusAllowsEditing = true,
    hasDeleteClaim = true,
    activityStatus = ActivityStatus.NOTSTARTED,
  } = {}) => {
    const solver = new ManagementStatusUpdateSolver(mockManagementFileResponse());
    vi.spyOn(solver, 'canEditActivities').mockReturnValue(statusAllowsEditing);

    mockGetActivities.mockResolvedValue([
      {
        id: activityId,
        managementFileId: fileId,
        activityTypeCode: { id: 'PERMIT', description: 'Permit' },
        activitySubTypeCodes: [],
        activityStatusTypeCode: { id: activityStatus, description: activityStatus },
        activityProperties: [],
        requestAddedDateOnly: null,
      },
    ]);

    const claims = [Claims.MANAGEMENT_VIEW, Claims.MANAGEMENT_EDIT];
    if (hasDeleteClaim) {
      claims.push(Claims.MANAGEMENT_DELETE);
    }

    const utils = render(
      <ManagementFileActivitiesListContainer
        managementFileId={fileId}
        statusSolver={solver}
        canEdit={canEdit}
        View={ManagementFileActivitiesListView}
      />,
      { useMockAuthentication: true, claims },
    );

    // Wait for the actual row before asserting that an action is absent.
    const viewButton = await utils.findByTestId(viewId);
    return { ...utils, viewButton };
  };

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('loads the file activities and shows Delete for an editable, not-started activity', async () => {
    const { getByTestId } = await setup();
    expect(mockGetActivities).toHaveBeenCalledWith(fileId);
    expect(getByTestId(deleteId)).toBeVisible();
  });

  it('hides Delete on a read-only file even with the delete claim and still opens View', async () => {
    const { viewButton, queryByTestId } = await setup({ canEdit: false });
    expect(viewButton).toBeVisible();
    expect(queryByTestId(deleteId)).not.toBeInTheDocument();

    fireEvent.click(viewButton);
    expect(mockShowDetail).toHaveBeenCalledWith(
      'management',
      fileId,
      'activities',
      activityId,
      false,
    );
    expect(mockDeleteActivity).not.toHaveBeenCalled();
  });

  it('hides Delete when the file status prevents editing activities', async () => {
    const { queryByTestId } = await setup({ statusAllowsEditing: false });
    expect(queryByTestId(deleteId)).not.toBeInTheDocument();
  });

  it('hides Delete when the user lacks the management delete claim', async () => {
    const { queryByTestId } = await setup({ hasDeleteClaim: false });
    expect(queryByTestId(deleteId)).not.toBeInTheDocument();
  });

  it('hides Delete once the activity is in progress', async () => {
    const { queryByTestId } = await setup({ activityStatus: ActivityStatus.INPROGRESS });
    expect(queryByTestId(deleteId)).not.toBeInTheDocument();
  });
});
