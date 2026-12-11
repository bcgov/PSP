import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { contactCases, ContactData, ContactKind } from '../../../data/contacts/contacts.data';
import { ContactDetailsPage } from '../../../pages/contacts/contact-details.page';
import { ContactsListPage } from '../../../pages/contacts/contacts-list.page';

function summary(data: ContactData) {
  const { name, firstName, middleNames, surname } = data.fields;
  return name ?? [firstName, middleNames, surname].filter(Boolean).join(' ');
}

function searchColumns(kind: ContactKind, data: ContactData) {
  const mailing = data.addresses.mailingAddress;
  return [
    data.fields.firstName ?? '',
    data.fields.surname ?? '',
    kind === 'Organization' ? summary(data) : data.organization ?? '',
    data.methods.email?.find((method) => method.index === 0)?.value ?? '',
    mailing?.lines[0] ?? '',
    mailing?.city ?? '',
    mailing?.provinceDisplay ?? '',
  ];
}

function uniqueIdentity(kind: ContactKind, data: ContactData): ContactData['fields'] {
  const suffix = randomUUID().slice(0, 8);
  return kind === 'Organization'
    ? { name: `${data.fields.name} PW ${suffix}` }
    : { surname: `${data.fields.surname}PW${suffix}` };
}

for (const { kind, rows, create, update } of contactCases) {
  test(`${kind} contact create, cancel, edit and search (rows ${rows.join('/')})`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const details = new ContactDetailsPage(page);
    const list = new ContactsListPage(page);
    const identity = uniqueIdentity(kind, create);
    const initial = { ...create, fields: { ...create.fields, ...identity } };
    const changes = { ...update, fields: { ...update.fields, ...identity } };
    const updated = { ...changes, fields: { ...initial.fields, ...changes.fields } };

    await details.create(kind);
    await details.fill(initial);
    await details.cancel();
    await list.filter(kind, summary(initial));
    await expect(list.noResults).toBeVisible();

    await details.create(kind);
    await details.fill(initial);
    await details.save();
    await details.expectDetails(kind, initial, summary(initial));
    await details.edit();
    await details.fill(changes);
    await details.save();
    await details.expectDetails(kind, updated, summary(updated));

    await list.goto();
    await list.filter(kind, summary(initial));
    await list.expectContact(summary(initial), searchColumns(kind, initial));
  });
}

for (const [kind, name] of [
  ['Individual', 'Gaston Tong'],
  ['Organization', 'Auto Corp Investments'],
] as const) {
  test(`search returns no results for a non-existing ${kind.toLowerCase()}`, async ({ page }) => {
    const list = new ContactsListPage(page);
    await list.goto();
    await list.filter(kind, name);
    await expect(list.noResults).toBeVisible();
    await expect(list.rows).toHaveCount(0);
  });
}

test('Contacts list filters, contents, pagination and sorting', async ({ page }) => {
  test.setTimeout(120_000);
  const list = new ContactsListPage(page);
  const details = new ContactDetailsPage(page);
  const { create } = contactCases[0];
  const data = {
    ...create,
    fields: { ...create.fields, name: `${create.fields.name} PW ${randomUUID().slice(0, 8)}` },
  };
  await details.create('Organization');
  await details.fill(data);
  await details.save();

  await list.goto();
  for (const label of ['Organizations', 'Individuals', 'PIMS users', 'Active']) {
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
  }
  for (const control of [list.name, list.city, list.search, list.reset, list.pageSize, list.next]) {
    await expect(control).toBeVisible();
  }
  for (const header of [
    'Summary',
    'First name',
    'Last name',
    'Organization',
    'E-mail',
    'Mailing address',
    'City',
    'Prov',
    'Edit/View',
  ]) {
    await expect(list.table.getByText(header, { exact: true })).toBeVisible();
  }
  for (const size of [5, 10, 20, 50, 100]) {
    await list.setPageSize(size);
  }
  for (const [column, index] of [
    ['summary', 2],
    ['firstName', 3],
    ['surname', 4],
    ['organizationName', 5],
    ['municipalityName', 8],
  ] as const) {
    await list.expectSortChangesFirstRow(column, index);
  }
  await list.goto();
  const first = list.rows.first().getByRole('cell').nth(2);
  await expect(first).toHaveText(/\S/);
  const firstSummary = await first.innerText();
  await list.next.click();
  await expect(first).toHaveText(/\S/);
  await expect(first).not.toHaveText(firstSummary);

  await list.filter('Individual', 'Maria Johnson', 'California');
  await expect(list.noResults).toBeVisible();
  await list.filter('Organization', summary(data), data.addresses.mailingAddress.city);
  await list.expectContact(summary(data), searchColumns('Organization', data));
});
