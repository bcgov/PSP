# Research migration

Source coverage comes from the six scenarios in `ResearchFiles.feature`, their Research, Documents and Notes step bindings, and the assertions in the Selenium Page Objects. The four Research entries repeated in `RegressionTesting.feature` map to the same tests. Playwright's Research smoke tests still exercise the initial create form and list navigation.

| Selenium scenario | Playwright equivalent | Implementation | Execution |
| --- | --- | --- | --- |
| 01 Research File Details | `research.spec.ts` · creates and updates research file details | Extended existing coverage with populated details, cancel, save, archive confirmation and automatic note | Passed on approved development target |
| 02 Research File Properties | `research-properties.spec.ts` · adds, researches, cancels and removes properties on a research file | PIN, address and coordinates, parcel order, property research fields, POI cancel, removal and edit | Passed on approved development target |
| 03 Research File Documents | `research-documents.spec.ts` · uploads, edits, filters and deletes research documents | Carried over the invalid-file check and added nine document types, metadata, cancellation, change verification, paging, sorting, filters and deletion | Blocked by document processing errors after upload |
| 04 Research File Notes | `research.spec.ts` · creates, edits, paginates and deletes research notes | Extended tab checks with create/edit cancellation, twelve notes, paging and deletion | Passed on approved development target |
| 05 Research File from Search | `research-properties.spec.ts` · creates a research file from a parcel found by PID on the map | PID search, create from parcel, descriptive property name and saved list entry | Passed on approved development target |
| 06 Research File List View | `research-list-view.spec.ts` · verifies research list layout, pagination, sorting and filters | Extended existing test with five page sizes, seven sortable columns, page navigation and positive/negative filters | Passed on approved development target |

Mutating tests create unique Research files in Playwright's per-test page context. The test environment needs the original seeded parcels, project codes and requester, sufficient list data for the 100-row check and differing sort values, and a working document service. Document uploads use synthetic text payloads and the existing SVG rejection fixture. If the application requests repair of a shared parcel's spatial details, the property test verifies the message and stops at that prompt. Test data records remain available for investigation after a run.

## Development verification

The Research run on December 2, 2026 reached the sign-in provider, which displayed a sign-in error and did not redirect to the application. Authentication setup timed out, so the six E2E cases and two smoke cases were skipped. A retry using the separately supplied credential was declined at the execution approval prompt.

The subsequent local Management migration also corrected Research document locators to use the document actions' test IDs and the document section's pagination control. Research remained discoverable and passed the scoped TypeScript check. Runtime status is unchanged.

Full-project TypeScript checking and unfiltered Playwright discovery later passed after the Acquisition takes-reminder spec was updated to import its existing fixtures.

The credential retry on December 2, 2026 authenticated successfully. Both smoke tests and the Research details, properties, notes, create-from-map and list E2E cases passed across the initial run and targeted reruns. After the upload UI checks passed, eight of the nine documents entered the PIMS Error state and the test could not open them for metadata editing.

The follow-up run passed both smoke tests and all five independent Research E2E cases in one run. The document case again reached a PIMS Error after upload submission, this time confirmed on `PSP-research-1.txt`. The case remains blocked and was left in the suite.
