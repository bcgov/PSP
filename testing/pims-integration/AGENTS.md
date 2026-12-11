# PIMS Playwright test architecture

- Use the existing developer-written Playwright tests, Page Objects, components, and fixtures as the architectural source of truth.
- Keep specifications focused on business scenarios, relevant actions, and expected outcomes. Keep scenario-level assertions visible where practical.
- Use Page Objects for locators, navigation, and UI interactions. Declare named, readonly locators and initialize them in constructors, following existing conventions.
- Place shared PIMS components in dedicated directories under `pages/` and reuse them through composition. Keep them independent of module-specific Page Objects, fixtures, and test data.
- Use fixtures for dependency injection, setup, preconditions, and supported cleanup. Keep the behavior under test in the specification.
- Put test inputs, expected values, and workbook-derived cases in `data/`, organized by functional module. Use `data/shared/` for cases shared by multiple modules.
- Reuse existing methods and utilities. Extract repeated or complex behavior where it improves readability, and avoid trivial wrappers.
- Verify actual input values with `toHaveValue`, and verify the selected option by value or label. Scope saved-view assertions to the corresponding field.
- Preserve Selenium and workbook coverage. Document discrepancies and their affected expectations. Keep expected values intact until an approved decision changes them.
- Record intentional deviations with the original scenario, affected coverage, and reason. Obtain QA approval before changing a scenario's target entity, data, or expected outcome.
- Synchronize on observable UI or application transitions. Avoid arbitrary waits and timeout increases that conceal synchronization problems.
- Obtain approval before modifying application source code to accommodate automation.

## Migration review and integration

- Use `automation-branch` as the working source for the migration. Obtain explicit approval before creating branches, pushing, merging, or rewriting Git history.
- Keep each commit focused on one functional module or architectural responsibility. Review shared framework changes separately from module-specific adoption. Keep structural moves and their import updates together, apart from functional refactoring.
- Preserve existing manual edits. Record new dependencies and any prerequisite changes so module PRs can be reviewed and integrated in order.

## Dependencies that affect module review

| Consumers | Prerequisites and existing coupling |
| --- | --- |
| Acquisition and Disposition Agreements | Both compose `AgreementComponent` through their own Page Objects and use its `AgreementData` contract for workbook cases in their respective data directories. |
| Acquisition and Management summaries | Both compose `ReminderComponent`. It can be reviewed independently of either summary. |
| Acquisition and Lease documents, Property documents | These flows use `FileDocumentsWorkflow` directly or through `PropertyDocumentsPage`. The workflow currently extends `ManagementDocumentsPage` and imports `ManagementDocumentData`. |
| Disposition and Project attachments, Admin CDOGS | These tests use `ManagementDocumentsPage` directly. Admin CDOGS additionally uses `AcquisitionCreatePage`. |
| Research documents | The document spec uses `DocumentsListPage` and `DocumentUploadModalPage` directly. |
| Property management | `PropertyManagementPage` uses `ManagementActivitiesPage`, and Property activity data imports `ActivityInvoiceData` from Management data. |
| Acquisition and Lease notes, checklists, and document cases | Both modules consume cases in `data/shared/`. Their checklist specs use `exerciseChecklist`. Shared document cases, Property document data, and Project attachment data currently import `ManagementDocumentData`. |
