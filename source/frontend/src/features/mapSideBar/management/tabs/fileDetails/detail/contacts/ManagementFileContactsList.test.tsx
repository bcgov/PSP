import { render, screen, within } from '@/utils/test-utils';
import { vi } from 'vitest';

import { ApiGen_Concepts_ManagementFileContact } from '@/models/api/generated/ApiGen_Concepts_ManagementFileContact';

import ManagementFileContactsList from './ManagementFileContactsList';

vi.mock('@/hooks/useKeycloakWrapper', () => ({
  default: () => ({
    hasClaim: () => true,
  }),
}));

vi.mock('@/hooks/useModalContext', () => ({
  useModalContext: () => ({
    setModalContent: vi.fn(),
    setDisplayModal: vi.fn(),
  }),
}));

describe('ManagementFileContactsList', () => {
  const mockContact = {
    id: 1,
    person: null,
    organization: {
      id: 1,
      name: 'Test Organization',
    },
    primaryContact: null,
    purpose: 'Test contact',
  } as ApiGen_Concepts_ManagementFileContact;

  const setup = (canEdit = true) => {
    return render(
      <ManagementFileContactsList
        managementFileContacts={[mockContact]}
        canEdit={canEdit}
        onContactEdit={vi.fn()}
        onContactDelete={vi.fn()}
      />,
    );
  };

    it('displays contact actions when the file is editable', () => {
        setup(true);

        expect(screen.getByText('Test Organization')).toBeInTheDocument();

        const row = screen.getByText('Test Organization').closest('[role="row"], tr');

        expect(row).not.toBeNull();

        expect(within(row as HTMLElement).getAllByRole('button')).toHaveLength(2);

        expect(screen.getByTitle('Delete contact')).toBeInTheDocument();
    });

    it('hides contact actions when the file is read-only', () => {
        setup(false);

        expect(screen.getByText('Test Organization')).toBeInTheDocument();

        const row = screen.getByText('Test Organization').closest('[role="row"], tr');

        expect(row).not.toBeNull();

        expect(within(row as HTMLElement).queryAllByRole('button')).toHaveLength(0);

        expect(screen.queryByTitle('Delete contact')).not.toBeInTheDocument();
    });
});