import { Formik, FormikProps } from 'formik';
import { createMemoryHistory } from 'history';
import { createRef } from 'react';

import { act, fillInput, renderAsync, RenderOptions, userEvent, waitFor } from '@/utils/test-utils';
import PropertySearchSelectorPidFormView, {
  IPropertySearchSelectorPidFormViewProps,
} from './PropertySelectorPidSearchView';
import { SubdivisionFormModel } from '@/features/mapSideBar/subdivision/AddSubdivisionModel';
import noop from 'lodash/noop';

const history = createMemoryHistory();

const onSearch = vi.fn();

describe('PropertySearchPidSelector component', () => {
  const setup = async (
    renderOptions: RenderOptions & {
      props?: Partial<IPropertySearchSelectorPidFormViewProps>;
    } = {},
  ) => {
    const ref = createRef<FormikProps<SubdivisionFormModel>>();
    const component = await renderAsync(
      <Formik<SubdivisionFormModel>
        innerRef={ref}
        onSubmit={noop}
        initialValues={new SubdivisionFormModel()}
      >
        <PropertySearchSelectorPidFormView
          loading={renderOptions.props?.loading ?? false}
          onSearch={onSearch}
          dataTestIdSection={renderOptions.props?.dataTestIdSection}
          dataTestIdSearchButton={renderOptions.props?.dataTestIdSearchButton}
        />
      </Formik>,
      {
        history,
        useMockAuthentication: true,
        claims: [],
        ...renderOptions,
      },
    );

    return {
      ...component,
      getFormikRef: () => ref,
    };
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders correctly', async () => {
    const component = await setup();
    expect(component.asFragment()).toMatchSnapshot();
  });

  it('keeps the default search and reset selectors when no test IDs are supplied', async () => {
    const { getByTestId } = await setup();

    expect(getByTestId('search')).toHaveAttribute('id', 'search-button');
    expect(getByTestId('reset-button')).toHaveAttribute('id', 'reset-button');
  });

  it('scopes custom parent PID selectors while retaining the DOM IDs', async () => {
    const { getByTestId } = await setup({
      props: {
        dataTestIdSection: 'parent-pid-section',
        dataTestIdSearchButton: 'parent-pid-search',
      },
    });

    const section = getByTestId('parent-pid-section');
    const search = getByTestId('parent-pid-search');
    const reset = getByTestId('reset-button');
    expect(section).toContainElement(search);
    expect(section).toContainElement(reset);
    expect(search).toHaveAttribute('id', 'search-button');
    expect(reset).toHaveAttribute('id', 'reset-button');
  });

  it('disables searchButton when loading', async () => {
    const { getByTitle } = await setup({ props: { loading: true } });

    expect(getByTitle('search')).toBeDisabled();
  });

  it('calls onSearch', async () => {
    const { getByTitle, container } = await setup();

    await waitFor(async () => {
      fillInput(container, 'pid', '123-456-789');
    });

    const searchButton = getByTitle('search');
    await act(async () => {
      userEvent.click(searchButton);
    });

    expect(onSearch).toHaveBeenCalled();
  });
});
