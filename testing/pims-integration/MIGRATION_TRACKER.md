# Playwright migration tracker

Scope is tracked by scenario group. Migration complete means the group has a Playwright implementation traced to its Selenium coverage. Static checks and execution against PIMS are recorded independently.

| Module and scenarios | Migration | Architecture | Static validation | E2E validation |
| --- | --- | --- | --- | --- |
| Acquisition Agreements pilot | Complete for pilot scope | Pilot refactoring complete, provisionally approved | TypeScript passed for the workspace. Pilot lint previously reported two diagnostic warnings. | Pending. The prior run stopped at sign-in. |
| Acquisition 16–19, Completion errors | Existing migrated scenarios retained | Refactored completion setup and interactions | Passed for this increment | Pending |
| Acquisition 03, Property Takes | Existing migrated cases retained. Search route parity documented below. | File precondition and Take interactions refactored | Passed for this increment | Pending |
| Acquisition 04–06, Checklist, documents and notes, and 12, list search | Existing migrated scenarios retained | Fixture and Page Object adoption complete for these specs | Passed for this increment | Pending |
| Acquisition other scenarios | Remaining scenario-by-scenario coverage audit | Refactoring review pending | Workspace checks and Acquisition discovery passed. Existing lint warnings remain in the Properties spec. | Pending |
| Disposition 04, Agreements | Existing migration. Edit parity pending QA review. | Provisionally complete | Passed | Pending |
| Disposition 05, Checklist | Complete for the saved selections | Refactoring complete for the migrated scope | Passed for this increment | Pending |
| Disposition 03, 12, 13, Appraisal, Offers, Sale and completion errors | Existing migrated coverage. Full Selenium and workbook parity review pending | Fixtures and offer locators refactored. Coverage review remains open. | Passed for this increment | Pending |
| Disposition 02, 06, 07, 10, Properties, documents, notes and completion | Existing migrated coverage. Full Selenium and workbook parity review pending | Fixture and data adoption started. Existing property, document and notes interactions still need review. | Passed for this increment | Pending |
| Disposition 01, 08, 09, 11, Details, map creation, search and no-price completion | Existing migrated coverage. Full Selenium and workbook parity review pending | Setup and UI interactions moved into Disposition fixtures and Page Objects. Coverage review remains open. | Passed for this increment | Pending |
| Other migrated modules | Module audit pending | Review pending. Preserve manual Research changes. | Workspace TypeScript passed | Pending review |

No scenario in this increment has an E2E pass recorded. Authenticated execution must reach the test bodies and complete against PIMS before recording an E2E pass.

Disposition is provisionally complete for architecture and static validation. Its agreement edit discrepancy remains pending QA review, and authenticated execution remains pending for the module.

## Workbook and Selenium traceability

- Acquisition completion scenarios 16–19 use `AcquisitionFiles` data rows 20 and 21, `Agreements` data row 7 and `Takes` data row 7. The four tests retain the Selenium modal expectations for a draft agreement, no takes, an in-progress take, and a draft H120.
- Acquisition Takes scenario 03 uses `AcquisitionFiles` data rows 5 and 6 and `Takes` data rows 1–6. Five creates, the update target, deletion, and area conversion assertions remain in the migrated workflow.
- Acquisition checklist, documents, and notes use `AcquisitionFiles` rows 7, 8, and 9. The checklist maps to `AcquisitionChecklist` row 1. Selenium document inputs are from rows 4 and 7 and note inputs from rows 3 and 4. This increment preserves the existing migrated inputs and assertions.
- Disposition Agreements uses `DispositionFiles` data rows 16 and 17 and `Agreements` data rows 8 and 9. The spec searches for and reopens its own test file before discard, save, edit and delete. It verifies saved values by field and checks both confirmation dialogs.
- Disposition Checklist uses `DispositionFiles` data row 7 and `DispositionChecklist` data row 1. All 38 migrated selections match the workbook sequence. The spec checks the selected options after reopening edit mode.
- The current Disposition increment also retains migrated coverage for details rows 2 and 3, map creation row 12, appraisal and sale rows 8 and 9, completion-error rows 14 and 15, property rows 5 and 13, and document and note file rows 10 and 11. Review field-level parity with Selenium before marking those groups complete.

## Known functional discrepancies and validation requirements

- Acquisition Agreements data row 2 expects a Draft cancellation reason. The current UI exposes the reason for Cancelled agreements. The original value remains in the opt-in diagnostic. Product disposition and authenticated execution are pending.
- **Disposition Agreements edit — pending QA review.** Selenium scenario 04 creates Agreement 1 from workbook Agreements data row 8 (Draft, Plan 005), searches for and reopens the file, discards and then saves Agreement 2 from row 9 (Draft, Plan 505), and edits Agreement 2 using the same row 9 values. It verifies those values on Agreement 2, then deletes the last agreement and asserts the count drops by one. Agreement 1 would therefore retain its row 8 values, although Selenium does not reassert its fields after deletion. The [Disposition workbook cases](data/disposition/disposition-agreements.data.ts) preserve both rows in full.
- The proposed Playwright coverage changes Agreement 1 from row 8 to row 9 before deleting Agreement 2. This exercises saving a changed form because the current UI disables Save on an unchanged form. It omits reopening and reapplying the values on Agreement 2, and its surviving agreement has row 9 values instead of row 8. The changed target and resulting state are coverage changes. Hold the scenario as written until QA decides how to handle the original unchanged edit and which coverage to retain.
- Acquisition Takes retains the existing Playwright return to the captured file URL before editing. Selenium reopens the file through list search. The migrated Take scenario therefore skips that specific lookup path. Acquisition list coverage is separate.
- Acquisition Properties retains the existing test-owned PID substitution for workbook PID `010-764-135` in its parcel-edit scenario. The original PID remains in the Takes scenario where the property details are left alone. Confirm the Properties substitution and supplied test data during functional review.
- Validate Disposition search reopening, modal text, field rendering, agreement ordering after edits, and checklist persistence after sign-in. Validate the completion-error messages and run property completion against the configured test-owned PID.
- Validate Acquisition completion dialogs, saved Take areas and dates, shared property selection, and document, checklist, and note persistence after sign-in.

## Dependencies for module PRs

- The Disposition Agreements spec requires the shared `pages/agreements/` component and contract already used by Acquisition. Its fixtures, list/popup navigation and workbook cases belong to Disposition.
- Acquisition completion uses `AgreementComponent` and the Acquisition Takes and summary Page Objects. The relevant property tests retain the existing `ManagementPropertiesPage` dependency. Acquisition documents, notes and checklist use the existing shared workflows.
- Disposition Properties uses shared map and property selection pages. Sales and completion use Disposition page, sales and property fixtures.
- Disposition attachments currently use `ManagementDocumentsPage` and its document data type, plus `NotesListPage`. Keep those prerequisites visible when separating module changes. The document ownership review remains open.
- Keep the existing data-directory relocation separate from functional spec edits when preparing review branches.
