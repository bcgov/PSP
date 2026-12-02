# Management migration

The source scenarios are in `ManagementFiles.feature`. The Playwright suite retains its existing Notice of Claim create and reminder tests. New cases use isolated Playwright pages and uniquely named Management files. List sorting and pagination still use the existing seeded list data.

| Selenium scenario | Playwright spec | Implementation | Execution |
| --- | --- | --- | --- |
| 01 Management File Details | `management-details.spec.ts` | Create, populate details and team, check status notes, reopen from list, cancel and save edits, and verify the resulting list row | Pending approval for test data writes |
| 02 Management File Properties | `management-properties.spec.ts` | PID, PIN and address linkage, ordering, disable and system note, reopen, and remove a file property | Pending approval for test data writes |
| 03 Management File Digital Documents | `management-documents.spec.ts` | Five uploads with metadata, cancellation, type/status update, pagination, sorting, filters and deletion of the test document | Pending approval for test data writes |
| 04 Management File Notes | `management-notes.spec.ts` | File and property-notes sections, twelve notes, cancel create and edit, save and delete | Pending approval for test data writes |
| 05 Management Files List View | `management-list-view.spec.ts` | Filter controls, columns, pagination, sorting, empty search and exact match for a test-owned file. The details case checks the cancelled file's project, region, team and historical number. | Pending approval for test data writes |
| 06 Management Activities Tab | `management-activities.spec.ts` | Add two activities, associate parcels, verify contacts and invoice calculations, edit one and check the updated activity and list | Pending approval for test data writes |
| 07 Management Activity Digital Documents | `management-documents.spec.ts` | Create an activity, upload five documents, save metadata and reopen to verify persistence | Pending approval for test data writes |
| 08 Management Activities List View | `management-list-view.spec.ts` | List controls, report controls, five page sizes, three asserted sorts, next-page results and empty search | Passed on approved development target |
| 09 Management Properties Error Delete | `management-properties.spec.ts` | Create an activity linked to the target parcel, attempt removal, verify the association warning and confirm all file properties remain | Pending approval for test data writes |

The property update workbook row has a PID and a blank PIN. The Selenium update binding only searches on a PIN, so the Playwright case carries over the observed removal and verification path. The blocked-removal workbook row defines zero activities. The replacement explicitly creates the activity that makes the deletion guard testable. The notes row has no linked property. The test verifies the Property Notes section and its columns with the data available for that scenario.

Development authentication subsequently succeeded for Research. Run results are in [the Research migration tracker](./RESEARCH-MIGRATION.md). Local verification passed for scoped TypeScript, ESLint, Prettier and whitespace checks. Playwright discovery listed nine new Management cases, two existing Management cases, six Research E2E cases, two Research smoke cases and authentication setup. Full-project TypeScript checking and unfiltered discovery also passed after the Acquisition takes-reminder spec was updated to import its existing fixtures. Unfiltered discovery lists 33 entries, including authentication setup.

The read-only Management Activities list test passed on December 2, 2026 after switching pagination to the accessible Next page button. The other Management cases still await execution. They need seeded parcels, contacts, projects and products, enough rows for the list assertions, and a working document service. Upload payloads are synthetic text files. Tests that create data leave their uniquely named records for investigation.
