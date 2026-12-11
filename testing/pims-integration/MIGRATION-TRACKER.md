# Selenium to Playwright migration

Updated December 7, 2026. The working tree was clean at the start. The prior trackers had been removed in Git history, so this tracker records their results alongside the current audit and verification. Sources are the six cases in `ResearchFiles.feature`, the nine cases in `ManagementFiles.feature`, and their C# bindings and page-object assertions. The four Research regression replays map to existing cases.

## Research

Regression baseline at the start of Admin Tools and Disposition. The 32 variants below have Playwright equivalents. Assertion coverage is recorded per variant. A blocked case has pending live parity, even where its assertions are present in code.

| Module | Mapped | Passed end to end | Blocked |
| --- | --- | --- | --- |
| Research | 6 | 5 | 1 |
| Management | 9 | 5 | 4 |
| Contacts | 8 | 2 | 6 |
| Projects | 9 | 0 | 9 |

| Selenium case | Playwright spec | Classification | Assertion comparison and execution |
| --- | --- | --- | --- |
| 01 File details | `research.spec.ts` | Implemented and successfully validated | Create, populated details, discard, archive confirmation, status note and saved list row passed December 2. |
| 02 Properties | `research-properties.spec.ts` | Implemented and successfully validated | PIN, address, coordinates, order, property research values, discarded POI, removal and update passed December 2. |
| 03 Documents | `research-documents.spec.ts` | Blocked | Upload rejection, cancellation, nine document variants, metadata, paging, sorting, filters and deletion are implemented. The queue returned PIMS Error after submission on December 2 and again on retry. Metadata and downstream assertions remain unverified. |
| 04 Notes | `research.spec.ts` | Implemented and successfully validated | Twelve notes, create and edit cancellation, paging, edit persistence and deletion passed December 2. |
| 05 From map search | `research-properties.spec.ts` | Implemented and successfully validated | PID search, prepopulated parcel, descriptive name and saved list entry passed December 2. |
| 06 List view | `research-list-view.spec.ts` | Implemented and successfully validated | Five page sizes, seven sortable columns, page navigation and positive and negative filters passed December 2. The independent list smoke test received Access Denied on December 7. |

## Management

| Selenium case | Playwright spec | Classification | Assertion comparison and execution |
| --- | --- | --- | --- |
| 01 File details | `management-details.spec.ts` | Blocked | Create and edit forms, header and audit, status notes, details, team and Notice of Claim, discard, save and final filtered row. |
| 02 Properties | `management-properties.spec.ts` | Implemented and successfully validated | PID, PIN, address, order, disable counts and system note, reload and remove. The legacy update data has a blank PIN, so its conditional search never runs. |
| 03 File documents | `management-documents.spec.ts` | Blocked | Main and related list controls, five document types, metadata, type and status change, cancellation, paging, sorting, filters and deletion. Queue failures surface separately from missing controls. |
| 04 Notes | `management-notes.spec.ts` | Implemented and successfully validated | Create, discard, edit and delete, plus property-note columns and the Management File Notes section on a linked parcel. Added a parcel prerequisite because the source row did not provide a usable linked parcel for the final navigation. |
| 05 Files list | `management-list-view.spec.ts` | Implemented and successfully validated | List controls, four sorts, paging, no results and a positive result using a test-owned file. Case 01 independently checks the edited file's historical reference, region, project, purpose, team and status in this table. |
| 06 Activities | `management-activities.spec.ts` | Blocked | Create form and parcel count, add two activities, update one, assert details and dates, verify external contact identities, assert invoice tax and totals and verify the activity table. |
| 07 Activity documents | `management-documents.spec.ts` | Blocked | Activity setup, related document controls, five uploads and metadata, and reopened detail verification. |
| 08 Activities list | `management-list-view.spec.ts` | Implemented and successfully validated | Filters, report controls, five page sizes, three asserted sorts and next-page behavior passed December 2. A fresh sign-in after the permission change restored access and the test passed again. |
| 09 Linked property deletion | `management-properties.spec.ts` | Implemented and successfully validated | Create the linked activity missing from the source fixture, submit removal, assert the original backend business-rule message, and verify the parcel and activity persist. |

## December 7 verification

Authentication refreshed successfully and the Research create-form smoke test passed. The Research list smoke test and the Management Activities list test displayed Access Denied in both parallel and serial runs. Their original assertions remain in place. The previous Research upload blocker was retained without another submission.

Automatic approval review declined the write-capable test run because it would create or change records in the shared non-production environment and an earlier instruction required separate approval. The user subsequently approved test data writes. All eight write-capable Management scenarios returned HTTP 403 when creating their test file. The property scenarios initially timed out during navigation, then reached the same HTTP 403 on serial retry. The shared create helper now reports the actual save response. Scenarios stopped before their downstream actions, including both document uploads. No CI, authentication configuration or Selenium files changed.

Full Playwright-project type checking, changed-file ESLint, formatting and whitespace checks passed.

## Permission-change verification

Fresh authentication succeeded and Management creates no longer returned HTTP 403. Properties, Notes, Files list, Activities list, and linked-property deletion passed across targeted runs. The new fixtures use South Coast Region so Management list filters can see the records. The Files list uses a test-owned historical reference and Draft status to exercise sorts with different values. The deletion test returns to the file summary after the backend rejects the removal and verifies persistence.

Details remains blocked because the project picker returned no option for the seeded Darrell Bay Ferry Terminal project (5500100) when searched by code or name. File Documents reached upload and metadata editing. After changing document type to MoTT plan, reopening showed the new type and Cancelled status but only the Related gazette metadata. The original metadata assertions remain in place.

The two activity scenarios remain blocked at invoice entry or calculation. Playwright reached the formatted pretax inputs, but the entry stalled on some runs, and one run displayed zero GST where the workbook expects $89.00. Keyboard entry also stalled. The suite retains direct fill with a bounded timeout, verifies the entered pretax value, and compares aggregate totals to the original workbook. The activity-document retries did not reach upload.

## Contacts

Source: `Contacts.feature`, `ContactsSteps.cs`, the Selenium Contacts and SearchContacts page objects, and the IndividualContacts and OrganizationContacts workbook sheets. All eight variants map to `tests/e2e/contacts/contacts.spec.ts`. There was no existing Contacts spec in this Playwright project.

| Selenium variant | Playwright coverage | Status |
| --- | --- | --- |
| Organization 1 → 2 | Cancel and confirm no saved record, create a complete contact, edit communication details and comments, verify view and search row | Blocked |
| Organization 3 → 4 | Create and edit alias, incorporation number, methods and property address, then verify the search row | Blocked |
| Individual 1 → 2 | Complete form, organization link, three addresses, updates, and search row | Blocked |
| Individual 3 → 4 | International addresses, update and remove an address line, then verify the search row | Blocked |
| Individual 5 → 6 | Minimum-data create and billing address update, then verify the search row | Blocked |
| Non-existing Individual, row 8 | Filter by Individual and assert empty results and the no-match message | Implemented and successfully validated |
| Non-existing Organization, row 6 | Filter by Organization and assert empty results and the no-match message | Implemented and successfully validated |
| List view, Organization row 1 | Filter controls, columns, five page sizes, five sort columns, next page, city/name no-match, and isolated result row | Blocked |

The two read-only searches passed on the approved dev URL. The six write-capable cases were discovered locally. Automatic approval review declined the live write run because it could not verify the scope of the approval reply. Each write-capable case uses its own uniquely named record.

## Projects

Source: `Projects.feature`, `ProjectSteps.cs`, the Selenium Projects and SearchProjects page objects, shared document and note steps and page objects, and the Projects, ProjectsProducts, DocumentsIndex, DocumentsDetails and Notes workbook sheets. There was no existing Projects spec in this Playwright project.

| Selenium variant | Playwright equivalent | Status |
| --- | --- | --- |
| Create row 1 | `projects.spec.ts` — one product, cost type and management team | Blocked |
| Create row 2 | `projects.spec.ts` — no products, work activity | Blocked |
| Create row 3 | `projects.spec.ts` — ten products and business function | Blocked |
| Create row 8 | `projects.spec.ts` — product reuse and override against a test-owned project | Blocked |
| Details rows 4 → 5 | `projects.spec.ts` — project fields, three product edits, team removal and replacement, and search | Blocked |
| Documents rows 8 → 9 | `project-attachments.spec.ts` — nine uploads, metadata, cancel, edit, page sizes, sorting, filters and test-owned document deletion | Blocked |
| Notes rows 6 → 7 | `project-attachments.spec.ts` — cancel create, 12 notes, cancel and save edits, page sizes and test-owned note deletion | Blocked |
| List view row 2 | `projects.spec.ts` — table controls, page sizes, four sorts, next page, region/status/code filters and exact result fields | Blocked |
| Duplicate row 2 | `projects.spec.ts` — re-submit the test-owned project and assert the duplicate business-rule alert | Blocked |

The read-only Projects list run passed page sizes, four sorts, next-page navigation, and the Northern Region and Planning counts. The original fixed project number, `AU-0003`, returned zero results on dev. The final test seeds a unique equivalent at runtime so it can assert the full record and current update date. That final lookup and the other eight write-capable scenarios need live execution. Authentication used the existing Playwright storage state. No project documents were uploaded in this run.

TypeScript, changed-file ESLint, Prettier and Git whitespace checks passed. Playwright discovered eight Contacts and nine Projects cases.

## Admin Tools

| Selenium case | Playwright equivalent | Status and parity |
| --- | --- | --- |
| Help Desk | `help-desk.spec.ts` | Implemented and successfully validated. Added description, confirmation controls, and dismissal assertions to the existing smoke suite. |
| User Management list | `admin-lists.spec.ts` | Blocked. Page displayed Access Denied on dev. Covers original columns, controls, five page sizes, five sorts, next page, and both account filters. |
| CDOGS templates | `cdogs-templates.spec.ts` | Implemented but not validated. Uses a uniquely named General Letter upload for cancel and deletion coverage. The document management route displayed Access Denied on the read access check. |
| Missing H120 template | `cdogs-templates.spec.ts` | Blocked. The dev prerequisite check received Access Denied. The case requires an environment where the H120 template is already absent, then creates a test-owned Acquisition File and requisition and checks the exact error. It does not delete a shared template. |
| Financial Code create and update | `financial-code.spec.ts` | Implemented but not validated. Covers required fields, create and update discard, persistence, and no-result filtering. |
| Duplicate Financial Code | `financial-code.spec.ts` | Implemented but not validated. Seeds a unique code, submits the same code again and checks the duplicate error. |
| Financial Codes list | `admin-lists.spec.ts` | Blocked. Page displayed Access Denied on dev. Covers controls, columns, five page sizes, four sorts, next page and all seven type filters. |

No template was uploaded or removed, and no financial codes were created or changed during the read-only runs.

## Disposition

Source: `DispositionFiles.feature`, `DispositionFileSteps.cs`, the Disposition file, search, checklist and offers/sales page objects, and the shared agreements, properties, documents and notes steps. The 13 variants use typed data from the Selenium workbook and existing Playwright document, note, map and property-selection components.

| Selenium case | Playwright spec | Status and parity |
| --- | --- | --- |
| 01 File details | `disposition.spec.ts` | Implemented but not validated. Required and maximum fields, project, product, team, discarded edits, status and region confirmations, and generated notes. |
| 02 Properties | `disposition-properties.spec.ts` | Blocked. Covers plan, historic file, POI and coordinate searches, link order and removal, and property detail updates using a separate test-owned parcel. Requires `PIMS_DISPOSITION_TEST_EDIT_PID`. |
| 03 Offers and sale | `disposition-sales.spec.ts` | Implemented but not validated. Appraisal and assessment, offer creation, discard, edit and removal, purchaser contacts, sale and tax fields, and computed proceeds. |
| 04 Agreements | `disposition-agreements.spec.ts` | Implemented but not validated. Add, discard, retry, edit and remove agreements on the test-owned Disposition File. The Selenium feature's final Acquisition label is a cross-module mismatch. The Playwright case verifies the intended Disposition File. |
| 05 Checklist | `disposition-checklist.spec.ts` | Implemented but not validated. Applies and reopens the 38 workbook checklist responses. |
| 06 Documents | `disposition-attachments.spec.ts` | Implemented but not validated. Nine types, saved metadata, discard and edit, page sizes, sorting, filters and test-owned document deletion. |
| 07 Notes | `disposition-attachments.spec.ts` | Implemented but not validated. Twelve notes, create and edit cancellation, audit details, page sizes and test-owned deletion. |
| 08 From map parcel | `disposition.spec.ts` | Implemented but not validated. Opens from the workbook PID, cancels untouched and edited forms, saves the file and verifies the parcel and file. |
| 09 Files list | `disposition.spec.ts` | Blocked. The first dev run loaded the list and exposed a select locator mismatch. The corrected retry reached SITEMINDER Session Expired before list assertions. The final positive filter still relies on the original read-only archived workbook record. |
| 10 Main path | `disposition-properties.spec.ts` | Blocked. Requires `PIMS_DISPOSITION_TEST_OWNED_PID` for the completion confirmation and the exact Disposed result. The Selenium PID points to shared inventory. |
| 11 No sales price | `disposition.spec.ts` | Implemented but not validated. Asserts the exact missing-price business rule. |
| 12 Status not Sold | `disposition-sales.spec.ts` | Implemented but not validated. Persists sale data and asserts the exact Sold-status business rule. |
| 13 Non-core inventory | `disposition-sales.spec.ts` | Implemented but not validated. Links the workbook non-core parcel and asserts the exact business-rule rejection. |

The existing Playwright setup reached SITEMINDER, which rejected the username or password configured in the current environment. The authenticated Disposition retry could not proceed. Dev write-capable scenarios were not executed. Inventory edit and disposal require separately approved, distinct test-owned parcels. No authentication settings, CI workflow, or Selenium source were changed.

On the approved write retry, the existing Playwright sign-in again reached SITEMINDER, which reported that the username or password was incorrect. No Disposition scenario executed during this retry. Playwright discovered 11 cases without the two inventory-fixture scenarios. Neither test-owned PID was configured.

## Migration and validation progress

Implementation measures whether the Playwright scenario is mapped and present. Live validation measures whether the complete business flow passed on dev. Runtime blockers are stabilization work and do not prevent migration of independent variants.

| Module | Distinct Selenium variants | Playwright implemented | Live passed | Remaining implementation |
| --- | ---: | ---: | ---: | ---: |
| Research | 6 | 6 | 5 | 0 |
| Management | 9 | 9 | 5 | 0 |
| Contacts | 8 | 8 | 2 | 0 |
| Projects | 9 | 9 | 0 | 0 |
| Admin Tools | 7 | 7 | 1 | 0 |
| Disposition | 13 | 13 | 0 | 0 |
| Properties | 23 | 9 complete, 1 partial | 0 | 14 |
| Acquisition | 18 | Baseline audit pending | Pending audit | Pending audit |
| Leases | 15 | Baseline audit pending | Pending audit | Pending audit |

Properties has 16 scenario definitions and eight examples in the lease indicator outline, for 23 variants. The Acquisition and Leases totals are standalone feature counts. Compare the 42 RegressionTesting entries against the standalone feature steps and workbook rows before counting unique coverage. The SubdivisionConsolidation feature is commented out in Selenium. Existing Playwright consolidation/subdivision specs remain present, and parity with the 11 commented example variants requires manual review.

### Stabilization issues

| Case | Classification | Evidence or suspected cause | Affected Playwright files | Stabilization next step |
| --- | --- | --- | --- | --- |
| Research documents | Unknown root cause | Queue returned PIMS Error after submission | `research-documents.spec.ts` | Reproduce once document processing is available and correlate the upload and queue responses. |
| Research list smoke | Environment or permission issue | Dev returned Access Denied during the later smoke run | `tests/smoke-tests/research.spec.ts` | Verify account claims and rerun smoke. |
| Management details | Outdated test data | The project picker returned no match for workbook project 5500100 by code or name | `management-details.spec.ts`, `management-details.data.ts` | Verify project visibility or provision the equivalent workbook fixture. |
| Management file documents | Potential application defect | Type and status persisted but four of five expected metadata values were absent on reopen | `management-documents.spec.ts`, `management-documents.page.ts` | Compare metadata request and reopened response before assigning the cause. |
| Management activities and activity documents | Unknown root cause | Pretax input stalled intermittently, one run showed $0 GST against $89 expected, and document case stopped at activity setup | `management-activities.spec.ts`, `management-documents.spec.ts`, `management-activities.page.ts` | Check formatted input commit, invoice calculation and persistence in a focused run. |
| Contacts write cases and Projects write cases | Environment or permission issue | Write execution was not approved by automatic review. No write-flow assertions ran. | `contacts.spec.ts`, `projects.spec.ts`, `project-attachments.spec.ts` | Reconfirm execution scope and rerun after dev authentication is available. |
| Projects list original lookup | Outdated test data | Fixed project AU-0003 returned no rows | `projects.spec.ts` | Validate the replacement test-owned project through the full list case. |
| Admin Tools protected routes | Environment or permission issue | User Management, Financial Codes and Templates displayed Access Denied | `admin-lists.spec.ts`, `financial-code.spec.ts`, `cdogs-templates.spec.ts` | Run with authorized Admin Tools claims. |
| Missing H120 template | Requires manual review | Original setup deletes a shared template. Current scenario requires H120 to already be absent. | `cdogs-templates.spec.ts` | Provision an isolated template-free environment. |
| Disposition team-role selector | Locator or UI change | The list filter is a select; fixed the locator from the dev snapshot | `disposition.spec.ts` | Confirm the corrected selector in the next authenticated run. |
| Disposition and Properties dev sign-in | Environment or permission issue | SITEMINDER session expired and the configured credential retry was rejected | `tests/auth.setup.ts`, Disposition and Properties specs | Restore the existing test account sign-in and rerun targeted cases. |
| Disposition parcel edit and disposal | Requires manual review | Two test-owned inventory fixtures are required for record edits and irreversible disposal | `disposition-properties.spec.ts`, `disposition.data.ts` | Provision two distinct approved test-only parcel PIDs. |

### Properties implementation

The search and inventory tabs map to `tests/e2e/properties/property-search.spec.ts`. List and map-layer coverage are in `property-list.spec.ts` and `property-map-layers.spec.ts`.

| Selenium case | Implementation | Live validation |
| --- | --- | --- |
| PIMS Files tab | Implemented. PID row 24, expand and verify five non-empty association tables. | Attempted. PIMS sign-in screen prevented map access. |
| Non-inventory property | Implemented. PID row 6, single pin, four tabs, and Title and Value. | Attempted. PIMS sign-in screen prevented map access. |
| Invalid property | Implemented. PID row 10 and the exact no-results message. | Attempted. PIMS sign-in screen prevented map access. |
| Strata property tabs | Implemented. Plan row 39, ten tabs, legal notations and registered charges. | Pending |
| Highway and Other | Implemented. Plan row 40, both layer tabs and original field assertions. | Pending |
| PMBC and Crown | Implemented. PID row 41, both layer tabs and original field assertions. | Pending |
| Properties List | Implemented. Original controls, five page sizes, three sorts, next-page results and all four workbook searches. | Pending |
| Map Features | Implemented. PIMS and external layer groups, original checkboxes and labels, and dismissal. | Pending |
| Notes | Implemented. Create/discard, edit/discard, and delete test-owned notes, verify the related table and follow both links. | Pending write execution |
| Improvements | Partially implemented. Three creates and second test-owned improvement update with saved field assertions. The inherited standalone Property Details assertions still need migration. | Pending write execution |
| Remaining 13 variants | Pending. Property Details, Management, Documents, Activity Documents, Related Documents, and eight Lease Active Indicator variants. | Pending |
