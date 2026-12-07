import { MultiSelectOption } from '@/interfaces/MultiSelectOption';
import { ApiGen_Concepts_Organization } from '@/models/api/generated/ApiGen_Concepts_Organization';
import { ApiGen_Concepts_Person } from '@/models/api/generated/ApiGen_Concepts_Person';

import { exists } from './utils';

export type IdSelector = 'O' | 'P';

export function formatApiPersonNames(person: ApiGen_Concepts_Person | null | undefined): string {
  return formatNames([person?.firstName, person?.middleNames, person?.surname]);
}

export function formatApiPersonNamesWithStatus(
  person: ApiGen_Concepts_Person | null | undefined,
): string {
  const name = formatApiPersonNames(person);
  return person?.isDisabled ? `${name} (Disabled)` : name;
}

export function formatTeamMemberLabel(
  person: ApiGen_Concepts_Person | null | undefined,
  organization: ApiGen_Concepts_Organization | null | undefined,
): string {
  if (exists(person)) {
    return formatApiPersonNamesWithStatus(person);
  }
  const name = organization?.name ?? '';
  return organization?.isDisabled ? `${name} (Disabled)` : name;
}

interface TeamMemberLike {
  person?: ApiGen_Concepts_Person | null;
  organization?: ApiGen_Concepts_Organization | null;
}

const isTeamMemberDisabled = (member: TeamMemberLike): boolean =>
  exists(member.person)
    ? member.person.isDisabled === true
    : member.organization?.isDisabled === true;

export function sortDisabledTeamMembersLast<T extends TeamMemberLike>(members: T[]): T[] {
  return [...members].sort(
    (a, b) => Number(isTeamMemberDisabled(a)) - Number(isTeamMemberDisabled(b)),
  );
}

export function formatNames(nameParts: Array<string | undefined | null>): string {
  return nameParts.filter(n => exists(n) && n.trim() !== '').join(' ');
}

export const getParameterIdFromOptions = (
  options: MultiSelectOption[],
  selector: IdSelector = 'P',
): string => {
  if (options.length === 0) {
    return '';
  }

  const filterOrgItems = options.filter(option => String(option.id).startsWith(selector));
  if (filterOrgItems.length === 0) {
    return '';
  }

  return filterOrgItems[0].id.split('-').pop() ?? '';
};
