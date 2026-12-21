import { ApiGen_Concepts_Organization } from '@/models/api/generated/ApiGen_Concepts_Organization';
import { ApiGen_Concepts_Person } from '@/models/api/generated/ApiGen_Concepts_Person';

import { formatTeamMemberLabel, sortDisabledTeamMembersLast } from './personUtils';

const person = (isDisabled: boolean) =>
  ({ firstName: 'John', surname: 'Doe', isDisabled } as ApiGen_Concepts_Person);
const organization = (isDisabled: boolean) =>
  ({ name: 'Acme', isDisabled } as ApiGen_Concepts_Organization);

describe('formatTeamMemberLabel', () => {
  it('returns the plain name for an active person', () => {
    expect(formatTeamMemberLabel(person(false), null)).toBe('John Doe');
  });

  it('appends (Disabled) for a disabled person', () => {
    expect(formatTeamMemberLabel(person(true), null)).toBe('John Doe (Disabled)');
  });

  it('returns the organization name for an org-only member', () => {
    expect(formatTeamMemberLabel(null, organization(false))).toBe('Acme');
    expect(formatTeamMemberLabel(undefined, organization(false))).toBe('Acme');
  });

  it('appends (Disabled) for a disabled organization', () => {
    expect(formatTeamMemberLabel(null, organization(true))).toBe('Acme (Disabled)');
  });

  it('returns an empty string when both person and organization are null or undefined', () => {
    expect(formatTeamMemberLabel(null, null)).toBe('');
    expect(formatTeamMemberLabel(undefined, undefined)).toBe('');
    expect(formatTeamMemberLabel(null, undefined)).toBe('');
  });

  it('uses the person when both person and organization are set', () => {
    expect(formatTeamMemberLabel(person(false), organization(true))).toBe('John Doe');
    expect(formatTeamMemberLabel(person(true), organization(false))).toBe('John Doe (Disabled)');
  });
});

describe('sortDisabledTeamMembersLast', () => {
  it('moves disabled members last while preserving relative order', () => {
    const members = [
      { id: 1, person: person(true), organization: null },
      { id: 2, person: null, organization: organization(false) },
      { id: 3, person: null, organization: organization(true) },
      { id: 4, person: person(false), organization: null },
    ];
    expect(sortDisabledTeamMembersLast(members).map(m => m.id)).toEqual([2, 4, 1, 3]);
  });

  it('uses the person disabled flag when both person and organization are set', () => {
    const members = [
      { id: 1, person: person(true), organization: organization(false) },
      { id: 2, person: person(false), organization: organization(true) },
    ];
    expect(sortDisabledTeamMembersLast(members).map(m => m.id)).toEqual([2, 1]);
  });

  it('treats members with neither person nor organization as enabled', () => {
    const members = [
      { id: 1, person: person(true), organization: null },
      { id: 2, person: null, organization: null },
      { id: 3, person: undefined, organization: undefined },
    ];
    expect(sortDisabledTeamMembersLast(members).map(m => m.id)).toEqual([2, 3, 1]);
  });
});
