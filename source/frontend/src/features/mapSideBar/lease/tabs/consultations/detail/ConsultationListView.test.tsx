import { createMemoryHistory } from 'history';

import { mockLookups } from '@/mocks/lookups.mock';
import { lookupCodesSlice } from '@/store/slices/lookupCodes';
import { useNotificationRepository } from '@/hooks/repositories/useNotificationRepository';
import {
  act,
  render,
  RenderOptions,
  userEvent,
  waitFor,
  getMockRepositoryObj,
} from '@/utils/test-utils';

import { vi } from 'vitest';
import ConsultationListView, { IConsultationListViewProps } from './ConsultationListView';
import { getMockApiConsultation } from '@/mocks/consultations.mock';
import Claims from '@/constants/claims';
import { usePersonRepository } from '@/features/contacts/repositories/usePersonRepository';
import { useOrganizationRepository } from '@/features/contacts/repositories/useOrganizationRepository';
import { ApiGen_CodeTypes_ConsultationOutcomeTypes } from '@/models/api/generated/ApiGen_CodeTypes_ConsultationOutcomeTypes';
import { ApiGen_CodeTypes_ConsultationTypeTypes } from '@/models/api/generated/ApiGen_CodeTypes_ConsultationTypeTypes';
import { toTypeCodeNullable } from '@/utils/formUtils';

vi.mock('@/hooks/repositories/useNotificationRepository');
vi.mocked(useNotificationRepository, { partial: true }).mockReturnValue({
  addNotification: getMockRepositoryObj(),
  updateNotification: getMockRepositoryObj(),
  deleteNotification: getMockRepositoryObj(),
  searchNotifications: getMockRepositoryObj([]),
});

const history = createMemoryHistory();
const storeState = {
  [lookupCodesSlice.name]: { lookupCodes: mockLookups },
};

const onAdd = vi.fn();
const onEdit = vi.fn();
const onDelete = vi.fn();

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

vi.mock('@/features/contacts/repositories/usePersonRepository');
vi.mocked(usePersonRepository).mockImplementation(() => ({
  getPersonDetail: mockGetPersonApi,
}));

vi.mock('@/features/contacts/repositories/useOrganizationRepository');
vi.mocked(useOrganizationRepository).mockImplementation(() => ({
  getOrganizationDetail: mockGetOrganizationApi,
}));

describe('ConsultationListView component', () => {
  // render component under test

  const setup = (
    renderOptions: RenderOptions & { props?: Partial<IConsultationListViewProps> },
    canEdit = true,
  ) => {
    const utils = render(
      <ConsultationListView
        {...renderOptions.props}
        loading={renderOptions?.props?.loading ?? false}
        consultations={renderOptions?.props?.consultations ?? []}
        onAdd={onAdd}
        onDelete={onDelete}
        onEdit={onEdit}
        canEdit={canEdit}
      />,
      {
        ...renderOptions,
        claims: [Claims.LEASE_EDIT],
        useMockAuthentication: true,
        store: storeState,
        history,
      },
    );

    return {
      ...utils,
    };
  };

  it('renders as expected', () => {
    const consultations = [
      { ...getMockApiConsultation(), id: 1 },
      { ...getMockApiConsultation(), id: 2 },
    ];
    const { asFragment } = setup({ props: { consultations } });
    expect(asFragment()).toMatchSnapshot();
  });

  it('displays loading spinner', async () => {
    const { getByTestId } = setup({ props: { loading: true } });

    const loading = getByTestId('filter-backdrop-loading');
    expect(loading).toBeVisible();
  });

  it('has all expected categories', async () => {
    const consultations = [
      { ...getMockApiConsultation(), id: 1 },
      { ...getMockApiConsultation(), id: 2 },
    ];
    const { getByText } = setup({ props: { consultations } });

    expect(getByText('District', { exact: false })).toBeVisible();
    expect(getByText('First Nation', { exact: false })).toBeVisible();
    expect(getByText('Headquarter (HQ)', { exact: false })).toBeVisible();
    expect(getByText('Regional planning', { exact: false })).toBeVisible();
    expect(getByText('Regional property services', { exact: false })).toBeVisible();
    expect(getByText('Strategic Real Estate (SRE)', { exact: false })).toBeVisible();
    expect(getByText('Other', { exact: false })).toBeVisible();
  });

  it('calls onAdd when clicked', async () => {
    const consultations = [
      { ...getMockApiConsultation(), id: 1 },
      { ...getMockApiConsultation(), id: 2 },
    ];
    const { getByText } = setup({ props: { consultations } });

    act(() => {
      getByText('Add Approval / Consultation', { exact: false }).click();
    });

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('displays the outcome as a header when clicked', async () => {
    const consultations = [{ ...getMockApiConsultation(), id: 1 }];
    const { getByText } = setup({ props: { consultations } });

    expect(getByText('Approval Denied')).toBeVisible();
  });

  it('displays the reminder button for a First Nation consultation with a requested date', () => {
    const consultations = [
      {
        ...getMockApiConsultation(),
        id: 1,
        consultationTypeCode: {
          ...getMockApiConsultation().consultationTypeCode,
          id: ApiGen_CodeTypes_ConsultationTypeTypes.FIRSTNATION,
        },
        requestedOn: '2024-01-01',
      },
    ];
    const { getByRole } = setup({ props: { consultations } });

    expect(
      getByRole('button', { name: 'Reminder for Lease First Nation Consultation' }),
    ).toBeVisible();
  });

  it('does not display the reminder button for a First Nation consultation without a requested date', () => {
    const consultation = {
      ...getMockApiConsultation(),
      id: 1,
      consultationTypeCode: {
        ...getMockApiConsultation().consultationTypeCode,
        id: ApiGen_CodeTypes_ConsultationTypeTypes.FIRSTNATION,
      },
    };
    const { queryByRole, rerender } = setup({
      props: { consultations: [{ ...consultation, requestedOn: null }] },
    });

    expect(
      queryByRole('button', { name: 'Reminder for Lease First Nation Consultation' }),
    ).toBeNull();

    rerender(
      <ConsultationListView
        loading={false}
        consultations={[{ ...consultation, requestedOn: '' }]}
        onAdd={onAdd}
        onDelete={onDelete}
        onEdit={onEdit}
      />,
    );

    expect(
      queryByRole('button', { name: 'Reminder for Lease First Nation Consultation' }),
    ).toBeNull();
  });

  it('does not display the reminder button for consultation types other than First Nation', () => {
    const consultations = [{ ...getMockApiConsultation(), id: 1, requestedOn: '2024-01-01' }];
    const { queryByRole } = setup({ props: { consultations } });

    expect(
      queryByRole('button', { name: 'Reminder for Lease First Nation Consultation' }),
    ).toBeNull();
  });

  it('calls onEdit when clicked', async () => {
    const consultations = [{ ...getMockApiConsultation(), id: 1 }];
    const { findByTitle } = setup({ props: { consultations } });

    const editButton = await findByTitle('Edit Consultation');

    act(() => {
      userEvent.click(editButton);
    });

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('calls onDelete when clicked', async () => {
    const consultations = [{ ...getMockApiConsultation(), id: 1 }];
    const { findByTitle, getByText } = setup({ props: { consultations } });

    const deleteButton = await findByTitle('Delete Consultation');

    act(() => {
      userEvent.click(deleteButton);
    });

    expect(
      getByText('You have selected to delete this Consultation. Do you want to proceed?'),
    ).toBeVisible();
  });

  it('Does not display action buttons when file in final status', async () => {
    const consultations = [{ ...getMockApiConsultation(), id: 1 }];
    const { queryByTitle, getByTestId } = setup({
      props: { consultations, isFileFinalStatus: true },
    });

    expect(queryByTitle('Delete Consultation')).toBeNull();
    expect(queryByTitle('Edit Consultation')).toBeNull();
    expect(getByTestId('tooltip-icon-consultation-edit-actions-cannot-edit-tooltip')).toBeVisible();
  });

  it('displays error consultation icon when there is at lease one consultation in error status', async () => {
    const consultations = [
      {
        ...getMockApiConsultation(),
        id: 1,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.APPRDENIED,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 2,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.CONSDISCONT,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 3,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.APPRGRANTED,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 4,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.CONSCOMPLTD,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 5,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.INPROGRESS,
        ),
      },
    ];
    const { getByTestId } = setup({ props: { consultations } });

    expect(getByTestId('error-icon')).toBeVisible();
  });

  it('displays info consultation icon when there is at least one in progress outcome and no error outcomes', async () => {
    const consultations = [
      {
        ...getMockApiConsultation(),
        id: 3,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.APPRGRANTED,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 4,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.CONSCOMPLTD,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 5,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.INPROGRESS,
        ),
      },
    ];
    const { getByTestId } = setup({ props: { consultations } });

    expect(getByTestId('info-icon')).toBeVisible();
  });

  it('displays ok consultation icon when all outcomes are in a completed status', async () => {
    const consultations = [
      {
        ...getMockApiConsultation(),
        id: 3,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.APPRGRANTED,
        ),
      },
      {
        ...getMockApiConsultation(),
        id: 4,
        consultationOutcomeTypeCode: toTypeCodeNullable(
          ApiGen_CodeTypes_ConsultationOutcomeTypes.CONSCOMPLTD,
        ),
      },
    ];
    const { getByTestId } = setup({ props: { consultations } });

    expect(getByTestId('ok-icon')).toBeVisible();
  });
});
