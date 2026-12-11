import { test as base } from '@playwright/test';
import { dispositionRecord } from '../data/disposition/disposition.data';
import { DispositionPage } from '../pages/disposition/disposition.page';
import { DispositionPropertiesPage } from '../pages/disposition/disposition-properties.page';
import { DispositionSalesPage } from '../pages/disposition/disposition-sales.page';
import { MapViewPage } from '../pages/map-view.page';
import { NotesListPage } from '../pages/notes/notes-list.page';

export const test = base.extend<{
  dispositionPage: DispositionPage;
  dispositionPropertiesPage: DispositionPropertiesPage;
  dispositionSalesPage: DispositionSalesPage;
  mapViewPage: MapViewPage;
  notesListPage: NotesListPage;
  dispositionWorkbookRow: number;
  dispositionFile: ReturnType<typeof dispositionRecord>;
}>({
  dispositionPage: async ({ page }, use) => {
    await use(new DispositionPage(page));
  },
  dispositionPropertiesPage: async ({ page }, use) => {
    await use(new DispositionPropertiesPage(page));
  },
  dispositionSalesPage: async ({ page }, use) => {
    await use(new DispositionSalesPage(page));
  },
  mapViewPage: async ({ page }, use) => {
    await use(new MapViewPage(page));
  },
  notesListPage: async ({ page }, use) => {
    await use(new NotesListPage(page));
  },
  dispositionWorkbookRow: [16, { option: true }],
  dispositionFile: async ({ dispositionPage, dispositionWorkbookRow }, use) => {
    const data = dispositionRecord(dispositionWorkbookRow);
    await dispositionPage.create(data);
    await use(data);
  },
});

export { expect } from '@playwright/test';
