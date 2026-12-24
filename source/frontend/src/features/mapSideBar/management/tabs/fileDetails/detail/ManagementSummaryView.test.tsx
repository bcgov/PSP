import Claims from '@/constants/claims';
import { screen, within } from '@testing-library/react';
import { getEmptyPerson } from '@/mocks/contacts.mock';
import { getEmptyOrganization } from '@/mocks/organization.mock';
import { toTypeCode } from '@/utils/formUtils';
import Roles from '@/constants/roles';
import { act, cleanup, render, RenderOptions, userEvent, waitForEffects } from '@/utils/test-utils';

import { ApiGen_CodeTypes_ManagementFileStatusTypes } from '@/models/api/generated/ApiGen_CodeTypes_ManagementFileStatusTypes';
import ManagementSummaryView, { IManagementSummaryViewProps } from './ManagementSummaryView';
import {
  mockManagementFileContactsResponse,
  mockManagementFileResponse,
} from '@/mocks/managementFiles.mock';
import ManagementStatusUpdateSolver from './ManagementStatusUpdateSolver';

const onEdit = vi.fn();
const onAddContact = vi.fn();
const onEditContact = vi.fn();
const onDeleteContact = vi.fn();

const mockManagementFileApi = mockManagementFileResponse();
const mockManagementFileContacts = mockManagementFileContactsResponse();
const mockFileStatusSolver = new ManagementStatusUpdateSolver(mockManagementFileApi);

const mockGetPersonApi = {
  error: undefined,
  response: undefined,
  execute: vi.fn(),
  loading: false,
  status: 200,
};

const mockGetOrganizationApi = {
  error: undefined,
  response: undefined,
  execute: vi.fn(),
  loading: false,
  status: 200,
};

describe('ManagementSummaryView component', () => {
  // render component under test
  const setup = async (
    renderOptions: RenderOptions & { props?: Partial<IManagementSummaryViewProps> },
  ) => {
    const utils = render(
      <ManagementSummaryView
        managementFile={renderOptions?.props?.managementFile ?? mockManagementFileApi}
        managementFileContacts={
          renderOptions?.props?.managementFileContacts ?? mockManagementFileContacts
        }
        fileStatusSolver={renderOptions?.props?.fileStatusSolver ?? mockFileStatusSolver}
        isLoading={false}
        onFileEdit={onEdit}
        onAddContact={onAddContact}
        onEditContact={onEditContact}
        onDeleteContact={onDeleteContact}
        responsiblePayerPerson={renderOptions?.props?.responsiblePayerPerson}
        responsiblePayerOrganization={renderOptions?.props?.responsiblePayerOrganization}
        primaryContact={renderOptions?.props?.primaryContact}
      />,
      {
        ...renderOptions,
        useMockAuthentication: true,
      },
    );

    return { ...utils };
  };

  beforeEach(() => {});

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('matches snapshot', async () => {
    const { asFragment } = await setup({});
    await waitForEffects();
    expect(asFragment()).toMatchSnapshot();
  });

  it('renders the edit button for users with management edit permissions', async () => {
    const { getByTitle, queryByTestId } = await setup({ claims: [Claims.MANAGEMENT_EDIT] });
    await waitForEffects();

    const editButton = getByTitle('Edit management file');
    expect(editButton).toBeVisible();
    const icon = queryByTestId('tooltip-icon-1-summary-cannot-edit-tooltip');
    expect(icon).toBeNull();
    await act(async () => userEvent.click(editButton));
    expect(onEdit).toHaveBeenCalled();
  });

  it('does not render the edit button for users that do not have management edit permissions', async () => {
    const { queryByTitle, queryByTestId } = await setup({
      claims: [],
    });
    await waitForEffects();

    const icon = queryByTestId('tooltip-icon-1-summary-cannot-edit-tooltip');
    const editButton = queryByTitle('Edit management file');
    expect(editButton).toBeNull();
    expect(icon).toBeNull();
  });

  it.each([
    ['Management File Status is "Completed"', ApiGen_CodeTypes_ManagementFileStatusTypes.COMPLETE],
    ['Management File Status is "Archived"', ApiGen_CodeTypes_ManagementFileStatusTypes.ARCHIVED],
  ])(
    'renders the warning icon for management files in non-editable status - %s',
    async (_: string, fileStatus: ApiGen_CodeTypes_ManagementFileStatusTypes) => {
      const mockManagementFile = {
        ...mockManagementFileResponse(),
        fileStatusTypeCode: toTypeCode(ApiGen_CodeTypes_ManagementFileStatusTypes.COMPLETE),
      };
      const mockFileStatusSolver = new ManagementStatusUpdateSolver(mockManagementFile);

      const { queryByTitle, queryByTestId } = await setup({
        props: {
          managementFile: mockManagementFile,
          fileStatusSolver: mockFileStatusSolver,
        },
        claims: [Claims.MANAGEMENT_EDIT],
        roles: [Roles.MANAGEMENT_FUNCTIONAL],
      });
      await waitForEffects();

      const editButton = queryByTitle('Edit management file');
      const icon = queryByTestId('tooltip-icon-1-summary-cannot-edit-tooltip');
      expect(editButton).toBeNull();
      expect(icon).toBeVisible();
    },
  );

  it('it does not render the warning icon for management files in non-editable status for Admins', async () => {
    const mockManagementFile = {
      ...mockManagementFileResponse(),
      fileStatusTypeCode: toTypeCode(ApiGen_CodeTypes_ManagementFileStatusTypes.COMPLETE),
    };
    const mockFileStatusSolver = new ManagementStatusUpdateSolver(mockManagementFile);

    const { queryByTitle, queryByTestId } = await setup({
      props: {
        managementFile: mockManagementFile,
        fileStatusSolver: mockFileStatusSolver,
      },
      claims: [Claims.MANAGEMENT_EDIT],
      roles: [Roles.SYSTEM_ADMINISTRATOR],
    });
    await waitForEffects();

    const editButton = queryByTitle('Edit management file');
    const icon = queryByTestId('tooltip-icon-1-summary-cannot-edit-tooltip');
    expect(editButton).toBeVisible();
    expect(icon).toBeNull();
  });

  it('renders management team member person', async () => {
    const apiMock = mockManagementFileResponse();
    const { findByText } = await setup({
      props: {
        managementFile: {
          ...apiMock,
          managementTeam: [
            {
              id: 1,
              managementFileId: 1,
              personId: 1,
              person: {
                ...getEmptyPerson(),
                id: 1,
                surname: 'Smith',
                firstName: 'Bob',
                middleNames: 'Billy',
                personOrganizations: [],
                personAddresses: [],
                contactMethods: [],
                rowVersion: 2,
              },
              teamProfileType: {
                id: 'NEGOTAGENT',
                description: 'Negotiation agent',
                isDisabled: false,
                displayOrder: null,
              },
              rowVersion: 2,
              organization: null,
              organizationId: null,
              primaryContact: null,
              primaryContactId: null,
              teamProfileTypeCode: null,
            },
          ],
        },
      },
      claims: [],
    });
    await waitForEffects();
    expect(await findByText(/Negotiation agent/)).toBeVisible();
    expect(await findByText(/Bob Billy Smith/)).toBeVisible();
  });

  it('renders responsible payer person', async () => {
    const apiMock = mockManagementFileResponse();

    const { findByText } = await setup({
      props: {
        managementFile: {
          ...apiMock,
          responsiblePayerPersonId: 100,
        },
        responsiblePayerPerson: {
          ...getEmptyPerson(),
          id: 100,
          surname: 'Monga',
          firstName: 'Aman',
          middleNames: null,
          personOrganizations: [],
          personAddresses: [],
          contactMethods: [],
          rowVersion: 1,
        },
      },
      claims: [],
    });

    await waitForEffects();

    expect(await findByText(/Aman Monga/)).toBeVisible();
  });

  it('renders responsible payer organization', async () => {
    const apiMock = mockManagementFileResponse();

    const { findByText } = await setup({
      props: {
        managementFile: {
          ...apiMock,
          responsiblePayerPersonId: null,
          responsiblePayerOrganizationId: 1000,
          responsiblePayerPrimaryContactId: null,
        },
        responsiblePayerOrganization: {
          ...getEmptyOrganization(),
          id: 1000,
          name: 'TEST COMPANY INC.',
        },
      },
      claims: [],
    });

    await waitForEffects();

    expect(await findByText(/TEST COMPANY INC./)).toBeVisible();
  });

  it('renders management team member organization', async () => {
    const apiMock = mockManagementFileApi;
    const { findByText } = await setup({
      props: {
        managementFile: {
          ...apiMock,
          managementTeam: [
            {
              id: 1,
              managementFileId: 1,
              organizationId: 1,
              organization: {
                ...getEmptyOrganization(),
                id: 1,
                name: 'Test Organization',
                alias: 'ABC Inc',
                incorporationNumber: '1234',
                comment: '',
                contactMethods: null,
                isDisabled: false,
                organizationAddresses: null,
                organizationPersons: null,
                rowVersion: null,
              },
              teamProfileType: {
                id: 'NEGOTAGENT',
                description: 'Negotiation agent',
                isDisabled: false,
                displayOrder: null,
              },
              rowVersion: 2,
              person: null,
              personId: null,
              primaryContact: null,
              primaryContactId: null,
              teamProfileTypeCode: null,
            },
          ],
        },
      },

      claims: [],
    });
    await waitForEffects();

    expect(await findByText(/Negotiation agent/)).toBeVisible();
    expect(await findByText(/Test Organization/)).toBeVisible();
    expect(await findByText(/No contacts available/)).toBeVisible();
  });

  it('renders management team member organization and primary contact', async () => {
    const apiMock = mockManagementFileApi;
    const { findByText } = await setup({
      props: {
        managementFile: {
          ...apiMock,
          managementTeam: [
            {
              id: 1,
              managementFileId: 1,
              organizationId: 1,
              organization: {
                ...getEmptyOrganization(),
                id: 1,
                name: 'Test Organization',
                alias: 'ABC Inc',
                incorporationNumber: '1234',
                comment: '',
                contactMethods: null,
                isDisabled: false,
                organizationAddresses: null,
                organizationPersons: null,
                rowVersion: null,
              },
              primaryContactId: 1,
              primaryContact: {
                ...getEmptyPerson(),
                id: 1,
                surname: 'Smith',
                firstName: 'Bob',
                middleNames: 'Billy',
                personOrganizations: [],
                personAddresses: [],
                contactMethods: [],
                rowVersion: 2,
                comment: null,
                isDisabled: false,
                preferredName: null,
              },
              teamProfileType: {
                id: 'NEGOTAGENT',
                description: 'Negotiation agent',
                isDisabled: false,
                displayOrder: null,
              },
              rowVersion: 2,
              person: null,
              personId: null,
              teamProfileTypeCode: null,
            },
          ],
        },
      },
      claims: [],
    });
    await waitForEffects();

    expect(await findByText(/Negotiation agent/)).toBeVisible();
    expect(await findByText(/Test Organization/)).toBeVisible();
    expect(await findByText(/Primary contact/)).toBeVisible();
    expect(await findByText(/Bob Billy Smith/)).toBeVisible();
  });

  it('renders the project and product', async () => {
    const { queryByTestId } = await setup({
      props: {
        managementFile: mockManagementFileApi,
      },
    });

    await waitForEffects();

    expect(queryByTestId('management-project')).toHaveTextContent('00048 - CLAIMS');
    expect(queryByTestId('management-product')).toHaveTextContent(
      '00055 AVALANCHE & PROGRAM REVIEW',
    );
  });

  it.each([
    {
      scenario: 'allows editing on an editable active file',
      canEdit: true,
      claim: true,
      status: ApiGen_CodeTypes_ManagementFileStatusTypes.ACTIVE,
      visible: true,
    },
    {
      scenario: 'keeps the section visible but hides the action on a read-only file',
      canEdit: false,
      claim: true,
      status: ApiGen_CodeTypes_ManagementFileStatusTypes.ACTIVE,
      visible: false,
    },
    {
      scenario: 'hides the action without the required claim',
      canEdit: true,
      claim: false,
      status: ApiGen_CodeTypes_ManagementFileStatusTypes.ACTIVE,
      visible: false,
    },
    {
      scenario: 'hides the action on an archived file',
      canEdit: true,
      claim: true,
      status: ApiGen_CodeTypes_ManagementFileStatusTypes.ARCHIVED,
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
    if (claim) claims.push(Claims.MANAGEMENT_EDIT);

    const { getByTestId, queryByTitle } = render(
      <ManagementSummaryView
        managementFile={managementFile}
        managementFileContacts={[]}
        fileStatusSolver={new ManagementStatusUpdateSolver(managementFile)}
        isLoading={false}
        responsiblePayerPerson={null}
        responsiblePayerOrganization={null}
        primaryContact={null}
        onFileEdit={vi.fn()}
        onAddContact={vi.fn()}
        onEditContact={vi.fn()}
        onDeleteContact={vi.fn()}
      />,
      { useMockAuthentication: true, claims },
    );
    await waitForEffects();
    expect(getByTestId('management-status')).toBeVisible();
    const action = queryByTitle('Edit management file');
    if (visible) {
      expect(action).toBeVisible();
    } else {
      expect(action).not.toBeInTheDocument();
    }
  });

  it('displays add, edit and delete contact actions when the file is editable', async () => {
    await setup({
      props: {
        managementFile: {
          ...mockManagementFileResponse(),
          canEdit: true,
        },
      },
      claims: [Claims.MANAGEMENT_EDIT],
    });

    await waitForEffects();

    const table = screen.getByTestId(
      'ManagementFileContactsContactsTable',
    );

    const rows = within(table).getAllByRole('row').slice(1);

    expect(rows.length).toBeGreaterThan(0);
    expect(screen.getByText('Add a Contact')).toBeVisible();

    rows.forEach(row => {
      expect(within(row).getByTitle('Delete contact')).toBeVisible();
      expect(within(row).getAllByRole('button')).toHaveLength(2);
    });
  });

  it('hides add, edit and delete contact actions when the file is read-only', async () => {
    await setup({
      props: {
        managementFile: {
          ...mockManagementFileResponse(),
          canEdit: false,
        },
      },
      claims: [Claims.MANAGEMENT_EDIT],
    });

    await waitForEffects();

    const table = screen.getByTestId(
      'ManagementFileContactsContactsTable',
    );

    const rows = within(table).getAllByRole('row').slice(1);

    expect(rows.length).toBeGreaterThan(0);
    expect(screen.queryByText('Add a Contact')).not.toBeInTheDocument();

    rows.forEach(row => {
      expect(within(row).queryByTitle('Delete contact')).not.toBeInTheDocument();
      expect(within(row).queryAllByRole('button')).toHaveLength(0);
    });
  });
});
