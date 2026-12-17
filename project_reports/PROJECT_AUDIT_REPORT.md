# Project Audit Report — HireLoom (Advanced Search & Data Table for Candidate Management)

**Assignment Title:** Advanced Search & Data Table for Candidate Management  
**Target Role:** Software Development Intern – Frontend  
**Workspace Audited:** `Bose-Professional-Frontend-Assignment_1` (`candidate-flow` / HireLoom)  
**Audit Date:** December 17, 2026  

---

## 1. Company Problem Statement & Evaluation Expectations

### 1.1 Purpose of the Assignment
The company wants a frontend workspace that enables recruiters and hiring managers to browse, search, filter, sort, edit, and run bulk actions over large volumes of candidate records without UI lag or layout breakage.

Specifically, the legacy recruitment workflow suffers from six pain points:
1. Difficulty applying multiple filters simultaneously.
2. Inability to edit candidate attributes inline.
3. No bulk selection and bulk actions.
4. Missing or unreliable column sorting.
5. Poor rendering of multiple associated jobs and education records per candidate.
6. Performance degradation on large datasets.

### 1.2 Frontend Skills Being Evaluated
For a Software Development Intern – Frontend role, the reviewer is testing:
- **State modeling & nested data handling:** Modeling one-to-many relationships (`candidate -> jobsAssociated[]`, where each job carries its own `currentStage`) rather than flattening stage onto the candidate.
- **Data transformation pipelines:** Cleanly composing filtering, sorting, and pagination without mutating source state.
- **React component architecture:** Separation of concerns, state lifting, controlled inputs, event propagation control (`e.stopPropagation()`), and avoiding unnecessary re-renders.
- **Large-dataset engineering:** Keeping DOM node counts small (via pagination or virtualization) and keeping filter/sort work responsive.
- **Edge-case & defensive UI design:** Handling missing fields, invalid ranges, empty results, long text, and decoupled draft vs. applied filters.

### 1.3 Most Critical Requirements & Why
1. **Job-Scoped Current Stage (`jobsAssociated[].currentStage`) & Coupled Filtering:** If a candidate applied to *UI/UX Designer (Technical Round)* and *Senior Software Engineer (Hired)*, filtering `Job = UI/UX Designer AND Stage = Hired` must **not** falsely match that candidate.
2. **Draft vs. Applied Filter Separation (Search / Apply button):** Changing builder inputs must not mutate the live table until the user explicitly clicks Apply / Search.
3. **Large Dataset Strategy:** Rendering 2,500+ table rows directly in the DOM causes layout thrashing; slicing via pagination (or virtualization) keeps DOM size constant.
4. **Single Source of Truth for Inline Edits & Bulk Actions:** Updating a salary or job stage in the table, bulk bar, or profile modal must update one shared state so filtering, sorting, counts, and modals stay synchronized.

---

## 2. Verification Environment & Limitations

Before reviewing individual requirements, note what was directly verified vs. blocked by the local environment:
- **Verified Directly:**
  - Full static inspection of all 23 source files (`src/`), CSS files, configuration files, `package.json`, and `tests/candidateUtils.test.mjs`.
  - `npm test` (`node --test tests/*.test.mjs`): **16/16 tests passed** across 4 suites in 235 ms.
  - `npm run lint` (`oxlint`): **0 errors, 1 warning** (`src/Welcome.jsx:63:21` calling `new Date().getFullYear()` during render).
  - `npm run build` (`vite build`): **Succeeded cleanly** in 13.69 s (`dist/assets/index-C0R2DvVk.js` 306.94 kB, `dist/assets/index-Ciq15uB4.css` 35.70 kB).
  - Custom Node verification script (`verify_workflows.mjs`) running the project's actual `mockCandidates.js` and `candidateUtils.js` functions against 2,500, 10,000, 50,000, and 100,000 records.
- **Not Verified (Environmental Limitation):**
  - Live interactive browser click/DOM testing via Chrome DevTools MCP failed because Google Chrome with remote debugging (`DevToolsActivePort`) was unavailable on the machine. Therefore, interactive DOM-only behaviors (modal focus, visual layout, toast timing, live click propagation, and React 19 state-updater scheduling during browser events) are marked **NOT VERIFIED** where runtime browser confirmation is required, and analyzed strictly from source code.

---

## 3. Requirement-by-Requirement Audit (Part 2)

### A. Candidate Data Model

| Field | Required? | Status | Implementation (`src/data/mockCandidates.js`) |
|---|---|---|---|
| Name | Yes | **SATISFIED** | `name` (`string`, lines 147, 252) |
| Email | Yes | **SATISFIED** | `email` (`string`, lines 153, 253) |
| Mobile Number | Yes | **SATISFIED** | `mobileNumber` (`string`, `""` on `index % 37 === 0`, lines 156–160, 254) |
| Jobs Associated | Yes | **SATISFIED** | `jobsAssociated` (`Array<{jobId, jobTitle, currentStage}>`, 0 to 7 items, lines 168–202, 255) |
| Current Stage per Job | Yes | **SATISFIED** | `jobsAssociated[j].currentStage` (8 stages in `APPLICATION_STAGES`, lines 18–27, 200) |
| Current Company | Yes | **SATISFIED** | `currentCompany` (`string`, `""` on `index % 29 === 0`, lines 163, 256) |
| Education | Yes | **SATISFIED** | `education` (`Array<{qualification, institution, graduationYear}>`, 2–6 items, lines 209–238, 259) |
| Applied Date | Yes | **SATISFIED** | `appliedDate` (ISO `YYYY-MM-DD`, `""` on `index === 101`, lines 241–243, 260) |
| Expected Salary | Yes | **SATISFIED** | `expectedSalary` (`number` in INR or `null` on `index === 103`, lines 246–247, 261) |

- **Additional fields present:** `id` (`CAND-0001`..`CAND-2500`), `numericId`, `location`, `experienceYears`, `reviewed` (boolean).
- **How it works:** `generateMockCandidates()` uses a deterministic Mulberry32 PRNG (`createSeededRng(20261216)`) to generate 2,500 realistic records with deliberate edge cases (68 missing mobile, 87 missing company, 37 zero-job candidates, 42 candidates with 5–7 jobs, 49 candidates with 4–6 education entries, 1 missing applied date, 1 missing salary, long names/emails, apostrophes).
- **Missing / Incorrect:** None on the data model itself. Current stage is properly scoped per job object.

---

### B. Advanced Filter View

- **Status:** **PARTIALLY SATISFIED**
- **Files & Components:** `src/components/FilterBuilder.jsx`, `src/components/FilterCondition.jsx`, `src/App.jsx` (lines 69–75, 138–235), `src/utils/candidateUtils.js` (lines 1–393).
- **Functions & State:** `searchInput`, `draftConditions`, `appliedSearch`, `appliedConditions`, `appliedReviewFilter`, `validateFilterConditions()`, `commitFilters()`, `filterCandidates()`, `matchesAndGroup()`, `splitConditionsIntoOrGroups()`.
- **How it works:**
  - Users can enter global search text and add multiple structured conditions for 8 fields (`candidateName`, `email`, `mobileNumber`, `job`, `currentStage`, `currentCompany`, `expectedSalary`, `appliedDate`) with `AND` / `OR` combinators.
  - Draft state (`searchInput`, `draftConditions`) is strictly isolated from applied state (`appliedSearch`, `appliedConditions`). `filteredCandidates` only updates when `commitFilters()` runs via **Apply Filters** or **Search & View Data Table** (or pressing Enter in text/salary inputs).
  - `validateFilterConditions()` blocks negative/NaN salaries and inverted `between` ranges (`min > max` for salary or `start > end` for date), showing `filterError`, and skips blank conditions with `validationNotice`.
  - `matchesAndGroup()` couples `job` (`is`) and `currentStage` rules in the same `AND` group onto the **same** `jobsAssociated` object (`jobs.some(app => app.jobTitle === posJob.value && stagePredicate(app.currentStage))`).
  - Individual applied chips can be removed (`handleRemoveAppliedCondition`, `handleClearAppliedSearch`), and **Clear All** resets everything.
- **What is missing or incorrect:**
  1. **Dead `appliedReviewFilter` state (`src/App.jsx` line 73):** `appliedReviewFilter` (`"all" | "reviewed" | "pending"`) is wired into `filterCandidates()`, `FilterBuilder.jsx` (lines 262–277), and `DataTableView.jsx` (lines 94–109), **but there is no UI selector anywhere to set it to `"reviewed"` or `"pending"`**. It is permanently `"all"`.
  2. **Multi-job + multi-stage edge case in the same `AND` group (`src/utils/candidateUtils.js` lines 307–315):** If a user adds `Job is Frontend Developer AND Stage is Interview AND Job is Backend Developer AND Stage is Screening`, `stagePredicate` tests every stage rule against every positive job (`stage === "Interview" && stage === "Screening"`), returning 0 results because stage rules are not paired individually to specific job rules.
  3. **Education is not filterable/searchable:** `FIELD_OPTIONS` and `filterCandidates` global search omit `education` (`qualification` / `institution`).
  4. **No "Reset Draft to Applied" / dedicated Reset Panel button:** `Clear All` wipes both draft and applied filters; `Load Applied into Builder` only appears when filters are already applied.
- **Recommended Correction:**
  - Add a Review Status dropdown (`All` / `Reviewed` / `Pending Review`) in `FilterBuilder.jsx` (or remove the dead `appliedReviewFilter` code).
  - Add `education` to global search and `FIELD_OPTIONS` if recruiters need degree/institution search.
  - Add a `"Reset Draft"` button when `draftConditions` differ from `appliedConditions`.

---

### C. Data Table

- **Status:** **SATISFIED**
- **Files & Components:** `src/components/DataTableView.jsx`, `src/components/CandidateTable.jsx`, `src/components/CandidateRow.jsx`, `src/App.css` (lines 1257–1410).
- **How it works:**
  - Renders a full semantic `<table>` displaying all 9 required fields across 8 columns: Checkbox, Candidate (Name + Reviewed badge + Email + Mobile), Current Company, Jobs Associated & Stage, Education, Applied Date, Expected Salary, and Profile action button.
  - Long names/emails use `max-width`, `text-overflow: ellipsis`, `white-space: nowrap`, and `title` tooltips so columns never blow out.
  - `.table-scroll` applies `overflow-x: auto` around `min-width: 920px` for narrower screens.
  - Empty filter results render `.empty-state` ("No candidates found") with a "Clear All Filters" button.
- **What is missing or incorrect:**
  - **No loading state:** Because all 2,500 records are generated synchronously on mount in `useState`, there is no skeleton or loading indicator (acceptable for synchronous local mock data, but would be needed for async API data).
  - **Minor UX detail:** When `candidates.length === 0`, the `<thead>` and `BulkActionBar` still remain visible above the empty-state panel.

---

### D. Column Sorting

- **Status:** **SATISFIED**
- **Files & Components:** `src/components/CandidateTable.jsx` (lines 22–81), `src/components/DataTableView.jsx` (lines 141–174), `src/App.jsx` (lines 78–81, 238–258), `src/utils/candidateUtils.js` (lines 395–425).
- **How it works:**
  - Supports sorting by **Candidate Name** (`name`), **Applied Date** (`appliedDate`), and **Expected Salary** (`expectedSalary`) in both ascending and descending directions, controllable via either clickable `<th>` headers or the toolbar dropdown + direction toggle.
  - `sortCandidates()` clones `[...candidates]`, sorts across the **entire `filteredCandidates` array** (after filtering, before pagination), resets `currentPage` to `1`, uses `numericId` as a deterministic tie-breaker for equal values, and always pushes missing dates (`""`) and missing/null salaries to the bottom regardless of sort direction.
  - Visual indicators (`ArrowUp`, `ArrowDown`, `ArrowUpDown`) reflect `sortConfig`.
- **What is missing or incorrect:**
  - Header `<th>` elements lack `aria-sort="ascending" | "descending"` attributes.
  - Other columns (`Current Company`, `Jobs Associated`, `Education`) are intentionally non-sortable.

---

### E. Inline Editing

- **Status:** **PARTIALLY SATISFIED** *(Code verified; interactive DOM flow NOT VERIFIED in live browser)*
- **Files & Components:** `src/components/InlineSalaryEditor.jsx`, `src/components/StageEditor.jsx`, `src/components/CandidateRow.jsx`, `src/App.jsx` (lines 296–327).
- **How it works:**
  - **Expected Salary (`InlineSalaryEditor`):** Clicking the salary button opens an `<input type="number">` with Save (`Check`), Cancel (`X`), `Enter` to save, and `Escape` to cancel. Validates `!trimmed || !Number.isFinite(parsed) || parsed <= 0 || parsed > 100000000`, showing `"Enter a valid positive amount."`. Valid edits call `onUpdateSalary(candidateId, rounded)` -> updates `candidates` state -> recomputes `filteredCandidates`, `sortedCandidates`, and `pagination`, and fires a toast.
  - **Current Stage (`StageEditor`):** Renders a controlled `<select>` for each job in `jobsAssociated` (both in table rows and inside `CandidateProfileModal`). Changing a stage calls `onUpdateJobStage(candidateId, jobId, nextStage)`, updating only that specific `jobId` inside `candidate.jobsAssociated` and firing a toast.
- **What is missing or incorrect:**
  1. `StageEditor` is an immediate `<select>` with no explicit edit/cancel confirmation (changing it commits immediately).
  2. **Cross-surface edit sync edge case:** If a user opens `InlineSalaryEditor` in the table row (leaving `isEditing = true`) and somehow modifies salary via the modal, `draft` isn't synced (unlikely since modal backdrop covers the table).
  3. **Live DOM click/keyboard verification:** `NOT VERIFIED` in a live browser due to Chrome DevTools unavailability.
- **Recommended Correction:** Keep `InlineSalaryEditor` and `StageEditor` pattern (it is clean); optionally add `Escape` / blur handling or keep explicit Save/Cancel buttons as implemented.

---

### F. Bulk Actions

- **Status:** **PARTIALLY SATISFIED** *(Latent React 19 state-updater side-effect bug + NOT VERIFIED in live browser)*
- **Files & Components:** `src/components/BulkActionBar.jsx`, `src/components/CandidateTable.jsx` (lines 17–20, 38–48), `src/App.jsx` (lines 84, 266–289, 348–424).
- **How it works:**
  - `selectedIds` (`Set`) tracks selected candidate IDs across rows.
  - Header checkbox selects/deselects **all candidates on the current page** (`pagination.items`) with `indeterminate` support (`somePageSelected`).
  - `BulkActionBar` displays selected count, `Clear Selection`, `Target job...` dropdown (`JOB_CATALOG`), `New stage...` dropdown (`APPLICATION_STAGES`), `Bulk Change Stage`, and `Mark as Reviewed`.
  - `handleBulkChangeStage(targetJobId, newStage)` checks `selectedIds.size === 0` and missing dropdowns, updates only candidates who have `targetJobId`, skips those who don't, clears `selectedIds`, and shows a feedback toast.
  - `handleBulkMarkReviewed()` sets `reviewed: true` on selected candidates, clears `selectedIds`, and shows a toast.
  - Filter changes (`commitFilters`, `handleRemoveAppliedCondition`, `handleClearAllFilters`, `drillDownWithCondition`) all clear `selectedIds`.
- **What is missing or incorrect (CRITICAL CODE REVIEW FINDING):**
  1. **Side-effects inside `setCandidates` updater (`src/App.jsx` lines 362–395 & 331–342):** In `handleBulkChangeStage`, `updatedCount` and `skippedCount` are mutated *inside* `setCandidates((prev) => ...)` and read immediately afterwards on line 387 (`if (updatedCount === 0)`). Similarly, `handleToggleReviewed` mutates `nextStatus` inside `setCandidates((prev) => ...)` and reads it on line 341. In React 19 (especially with `<StrictMode>` in `src/main.jsx` line 7 or deferred render-phase updaters), state updaters are **not guaranteed to run synchronously before the next line**, and in StrictMode development they run **twice**. If deferred to render, `updatedCount` stays `0`, causing `handleBulkChangeStage` to wrongly emit the error toast `"None of the selected candidates have an application for ..."` and leave `selectedIds` selected even though the update happens on render! If run twice in StrictMode, counts double (`Updated 6 candidate(s)...` for 3 candidates).
  2. **Stale `selectedIds` after inline edit:** If a candidate is selected while a filter is active (e.g. `Stage = Interview`) and the user inline-edits that candidate's stage to `Shortlisted`, the candidate drops out of `filteredCandidates` but remains inside `selectedIds` (hidden selection).
  3. **Select-all scope:** Select-all only selects the current page (e.g. 25 rows), not all matching candidates across pages.
  4. **Bulk errors:** Only handles client validation errors (empty selection, missing dropdowns, zero selected candidates having the target job); no simulated partial-failure rollback since there is no async backend.
- **Recommended Correction:**
  - **CRITICAL FIX:** Compute `updatedCount` and `skippedCount` synchronously from the current `candidates` state *before* calling `setCandidates(...)` (or store the computed summary outside the pure updater), and make the updater inside `setCandidates(prev => ...)` 100% pure with zero side effects. Same for `handleToggleReviewed`.
  - Filter `selectedIds` (or remove `candidateId` from `selectedIds`) if an inline edit removes a candidate from `filteredCandidates`, or prune `selectedIds` against `filteredCandidates`.

---

### G. Footer and Counts

- **Status:** **SATISFIED**
- **Files & Components:** `src/components/Pagination.jsx`, `src/components/DataTableView.jsx` (lines 48–52, 136–138, 198–208), `src/components/Sidebar.jsx` (lines 87–115).
- **How it works:**
  - Footer displays `"Showing 1–25 of 2,500 candidates · 0 selected"` (or `"Showing 0 of 0 candidates · 0 selected"` when empty).
  - Top filter strip displays `"Showing X matching candidates out of 2,500"`.
  - Counts are derived directly from `sortedCandidates.length`, `pagination.startItem`, `pagination.endItem`, and `selectedIds.size`, so they stay accurate after filtering, sorting, pagination, and bulk actions.

---

### H. View More / View Less

- **Status:** **SATISFIED** *(Code verified; DOM layout expansion NOT VERIFIED in live browser)*
- **Files & Components:** `src/components/ExpandableList.jsx`, `src/components/CandidateRow.jsx` (lines 62–99), `src/App.css` (lines 1412–1445).
- **How it works:**
  - Both `jobsAssociated` and `education` use `<ExpandableList items={...} initialLimit={2} />`.
  - Collapsed by default (`expanded = false`), showing at most 2 items and a `"View More (+N)"` button when `items.length > 2`.
  - Clicking toggles `"View Less"` / `"View More (+N)"` with `aria-expanded={expanded}` and `e.stopPropagation()`.
  - Each cell has its own `ExpandableList` state, so rows expand independently.
  - Long lists (`expanded && items.length > 4`) receive `.expandable-scroll` (`max-height: 190px; overflow-y: auto`), preventing extreme row height growth.
- **What is missing or incorrect:** None in code; visual overflow check in browser is `NOT VERIFIED`.

---

### I. Candidate Profile

- **Status:** **PARTIALLY SATISFIED** *(Code verified; modal interaction NOT VERIFIED in live browser)*
- **Files & Components:** `src/components/CandidateProfileModal.jsx`, `src/components/CandidateRow.jsx` (lines 20–52, 111–121), `src/App.jsx` (lines 86, 127–130, 292–294, 634–645).
- **How it works:**
  - Clicking the candidate identity button in the `Candidate` column (`candidate-profile-trigger`) or the Eye icon button (`btn-icon-view`) sets `profileCandidateId`.
  - `profileCandidate` is derived live via `candidates.find(c => c.id === profileCandidateId)`, ensuring edits in the modal and table share one source of truth.
  - Displays all candidate fields, inline `InlineSalaryEditor`, per-job `StageEditor`, full education history, scheduled interviews, `"Mark as Reviewed / Unreviewed"`, and `"Schedule Interview"`.
  - Closes on `Escape` key, backdrop click, `X` button, or `Back to Candidates` button.
  - Interactive elements inside rows (`checkbox`, `StageEditor`, `InlineSalaryEditor`, `ExpandableList`) use `stopPropagation()` and sit outside the profile trigger button, preventing accidental modal opens.
- **What is missing or incorrect:**
  1. **Row-click behavior vs. assignment wording:** Requirement 11 states *"Open a candidate profile page or modal when clicking a candidate's profile row"*. In `CandidateRow.jsx` line 20, `<tr>` itself has no `onClick` handler — clicking empty cells like `Current Company` or `Applied Date` does nothing; only clicking the `Candidate` cell button or `Eye` icon opens the modal. While safer against accidental clicks, an evaluator clicking the middle of a row might think row click doesn't work.
  2. **Modal keyboard accessibility:** `CandidateProfileModal` does not trap `Tab` focus inside the dialog and does not restore focus to the opener element when closed.

---

### J. Large Dataset and Performance

- **Status:** **SATISFIED**
- **Files & Components:** `src/data/mockCandidates.js`, `src/App.jsx` (lines 66, 106–130, 266–345), `src/components/CandidateRow.jsx` (`memo`), `src/utils/candidateUtils.js` (`paginateItems`), `src/components/InterviewScheduleView.jsx` (line 37 `.slice(0, 60)`).
- **Actual Performance Strategy Used:**
  - **Client-side pagination** (`10`, `25`, `50`, `100` rows per page) — only 25 rows (default) to 100 rows are mounted in the DOM at any time out of 2,500 candidates.
  - **`useMemo`** wraps `filteredCandidates`, `sortedCandidates`, `pagination`, `profileCandidate`, and dashboard/pipeline stats (`DashboardOverview.jsx`, `JobsPipelineView.jsx`).
  - **`useCallback`** stabilizes row handlers (`handleToggleSelect`, `handleUpdateJobStage`, `handleUpdateSalary`, `handleOpenProfile`).
  - **`React.memo`** wraps `CandidateRow`, avoiding re-renders of unmodified rows when toggling selection on one row or when toast notifications appear/dismiss in `App.jsx`.
- **Measured Node Benchmarks (on `mockCandidates.js` + `candidateUtils.js`):**
  - `N = 2,500`: generate `12.84 ms`, filter `5.52 ms`, sort all by name `9.28 ms`.
  - `N = 10,000`: generate `65.46 ms`, filter `39.32 ms`, sort all by name `44.18 ms`.
  - `N = 50,000`: generate `239.30 ms`, filter `52.71 ms`, sort all by name `232.84 ms`.
  - `N = 100,000`: generate `610.48 ms`, filter `89.68 ms`, sort all by name `470.08 ms`.
- **Bottlenecks & Limitations:**
  - `sortCandidates()` calls `String.prototype.localeCompare` inside the comparator without a cached `Intl.Collator`, costing ~470 ms on 100,000 candidates.
  - `App.jsx` holds all state (`toast`, `mobileMenuOpen`, `draftConditions`, `candidates`), so typing in `FilterBuilder` or showing a toast re-renders `App`; `DataTableView` and `CandidateTable` are not memoized, though `CandidateRow` IS memoized.
  - No virtualization (`react-window` / `@tanstack/react-virtual`) is used (not needed with 25–100 rows per page, though virtualization would be needed if showing 1,000+ rows simultaneously without pagination).

---

### K. Responsiveness and Accessibility

- **Status:** **PARTIALLY SATISFIED** *(CSS/HTML verified statically; rendered viewport behavior & keyboard navigation NOT VERIFIED in live browser)*
- **Files:** `src/App.css` (lines 2067–2248), `src/Welcome.css` (lines 262–335), `src/index.css` (lines 84–90), all JSX components.
- **What is implemented:**
  - Responsive CSS breakpoints at `1120px`, `860px`, and `600px`: off-canvas mobile sidebar drawer with backdrop (`Sidebar.jsx`), stacked filter rows, horizontal `.table-scroll` (`min-width: 920px`), stacked modal detail grids.
  - Semantic landmarks (`<main>`, `<aside>`, `<header>`, `<footer>`, `<section>`, `<nav>`, `<dl>/<dt>/<dd>`, `<table>`), `role="dialog"`, `aria-modal="true"`, `role="tablist"`, `aria-live="polite"`, `aria-expanded`, `aria-label` on controls, `:focus-visible` outlines.
- **What is missing or incorrect:**
  - No focus trap or focus restoration in `CandidateProfileModal`.
  - `<th>` sort buttons do not expose `aria-sort`.
  - Visual overflow/overlap on tablet & mobile viewports is `NOT VERIFIED` in a live browser.

---

### L. Edge Cases (All 17 Cases)

| # | Edge Case | Status | Evidence / Behavior |
|---|---|---|---|
| 1 | Zero search results | **SATISFIED** | `filterCandidates("ZZZNONEXISTENT999")` returns `[]`; `CandidateTable` renders `.empty-state`; footer shows `Showing 0 of 0 candidates`. |
| 2 | Empty candidate dataset | **SATISFIED** | `paginateItems([], 1, 25)` returns `startItem: 0, endItem: 0, totalPages: 1`; `CandidateTable` shows empty state; `DashboardOverview` guards `Math.max(1, ...)` against `/0`. |
| 3 | Missing candidate information | **SATISFIED** | Missing `mobileNumber`, `currentCompany`, `appliedDate`, `expectedSalary`, `graduationYear` render `"Not provided"`, `"—"`; missing values excluded from negative filters (`is_not`, `not_contains`) and pushed to bottom in sort. |
| 4 | Extremely long candidate names | **SATISFIED** | `CAND-0004` (`Venkatanarasimha Subramanian-Krishnamurthy`) uses `max-width: 190px; text-overflow: ellipsis; white-space: nowrap` + `title` tooltip. |
| 5 | Extremely long email addresses | **SATISFIED** | Table uses `max-width: 195px; text-overflow: ellipsis`; Modal uses `.break-all` (`word-break: break-word`). |
| 6 | Multiple associated jobs | **SATISFIED** | `CAND-0003` has 7 jobs; `ExpandableList` collapses to 2 and scrolls past 4 (`max-height: 190px`). |
| 7 | Extremely long education records | **SATISFIED** | `CAND-0002` has 6 education items; `ExpandableList` collapses to 2 and adds `.expandable-scroll` past 4. |
| 8 | Invalid salary values | **SATISFIED** | Filter rejects `< 0`, `NaN`, or `min > max`; `InlineSalaryEditor` rejects `<= 0`, empty, `NaN`, or `> 100,000,000`. |
| 9 | Invalid or missing dates | **PARTIALLY SATISFIED** | Missing `appliedDate` renders `"—"` and sorts last; `between` validates `min > max`. Non-`between` date operators rely on `<input type="date">` without regex validation if invalid strings are passed programmatically. |
| 10 | Editing and then sorting | **SATISFIED** *(Logic verified)* | `onUpdateSalary` updates `candidates`, which triggers `useMemo` for `sortedCandidates`. |
| 11 | Editing and then filtering | **SATISFIED** *(Logic verified)* | `onUpdateSalary` / `onUpdateJobStage` updates `candidates`, triggering `useMemo` for `filteredCandidates`. |
| 12 | Bulk actions without selection | **SATISFIED** *(Code verified; toast NOT VERIFIED in browser)* | `handleBulkChangeStage` / `handleBulkMarkReviewed` guard `selectedIds.size === 0` and emit error toast. |
| 13 | Select-all after filters applied | **SATISFIED** *(Code verified)* | `handleToggleSelectPage` maps `pagination.items` (the filtered, sorted current page), not all 2,500 records. |
| 14 | Changing filters after selecting | **PARTIALLY SATISFIED** | Applying/clearing filters clears `selectedIds` (`setSelectedIds(new Set())`), **but** inline editing a candidate out of an active filter leaves its ID in `selectedIds`. |
| 15 | Opening profile during table actions | **SATISFIED** *(Code verified)* | `e.stopPropagation()` on checkbox cell, `StageEditor`, `InlineSalaryEditor`, and `ExpandableList` prevents unintended profile triggers. |
| 16 | Large datasets (2,500–100,000) | **SATISFIED** *(2,500 paginated cleanly; 100k benchmarked)* | Pagination renders 25–100 rows; 2,500-record filter takes ~5.5 ms, sort ~9.3 ms. At 100k, `localeCompare` sort reaches ~470 ms. |
| 17 | Bulk-action errors | **PARTIALLY SATISFIED** | Handles missing target job/stage, empty selection, and 0 matching job holders; **however**, `updatedCount`/`skippedCount` inside `setCandidates` updater is a React 19 concurrency/StrictMode bug (`App.jsx` lines 362–395). |

---

## 4. Actual Application Testing Results (Part 3)

| Workflow | Objective | Method Used | Expected Result | Actual Observed Result | Status |
|---|---|---|---|---|---|
| **WF1 – Advanced Search** | Combine 3 AND rules (`Frontend Developer` + `Interview` + `Salary > 10L`), OR rules, draft isolation | Unit tests + `verify_workflows.mjs` + code audit | Draft isolated until Apply; matched candidates satisfy all 3 rules on same job | `52` candidates matched; `allStrictlyMatchSameJobAndStage: true`; OR (`Frontend OR Hired`) = `651`; draft state isolated in `App.jsx` | **PARTIALLY VERIFIED** *(Logic PASS; live UI click NOT VERIFIED)* |
| **WF2 – Sorting** | Sort Name, Date, Salary asc/desc + post-filter sort | Unit tests + `verify_workflows.mjs` | Missing values last; exact asc/desc order | Name asc: `Aarav Agarwal`, desc: `Yash Verma`; Date asc: `2025-01-01`..`""`, desc: `2026-11-11`..`""`; Salary asc: `450000`..`null`, desc: `2850000`..`null` | **PARTIALLY VERIFIED** *(Logic PASS; header UI click NOT VERIFIED)* |
| **WF3 – Inline Editing** | Edit salary & job stage inline, validate invalid salary | Code inspection (`InlineSalaryEditor.jsx`, `StageEditor.jsx`, `App.jsx`) | Invalid rejected; valid updates state + table + toast | Validation & state updaters exist cleanly; live DOM input/toast interaction could not run | **NOT VERIFIED** *(Browser unavailable)* |
| **WF4 – Bulk Operations** | Select rows, bulk change stage, mark reviewed, empty selection | Code inspection (`BulkActionBar.jsx`, `App.jsx`) | Updates matching job only, clears selection, shows counts | Code scoping to `targetJobId` is accurate, **but** `updatedCount` / `skippedCount` read after `setCandidates(prev => ...)` risks stale `0` or StrictMode doubling | **NOT VERIFIED (Bug Found in Code)** |
| **WF5 – View More / View Less** | Expand/collapse jobs & education per row | Code inspection + dataset check (`CAND-0002` has 6 edu, `CAND-0003` has 7 jobs) | Initial 2 shown; independent toggle; scroll past 4 | `ExpandableList` uses local `expanded` state and `stopPropagation()`; live click not run | **NOT VERIFIED** *(Browser unavailable)* |
| **WF6 – Candidate Profile** | Open modal for multiple candidates, sync edits, close | Code inspection (`CandidateProfileModal.jsx`, `App.jsx`) | Correct candidate shown, edits synced, Escape/X closes | Derived from `candidates.find(...)` + Escape listener; live modal interaction not run | **NOT VERIFIED** *(Browser unavailable)* |
| **WF7 – Large Dataset** | 2,500+ records filtering, sorting, pagination | `verify_workflows.mjs` + unit tests | Fast pagination, accurate counts (`1-25 of 2500`) | 2,500 gen `12.84 ms`, filter `5.52 ms`, sort `9.28 ms`; `paginateItems` exact (`1-25`, `51-100`, `2401-2500`) | **PARTIALLY VERIFIED** *(Logic & speed PASS; DOM scroll NOT VERIFIED)* |
| **WF8 – Edge Cases** | Zero results, invalid ranges, missing values, responsive layout | `verify_workflows.mjs` + unit tests + CSS inspection | Empty state, range errors, safe missing displays | Zero results -> `0-0`; inverted salary/date ranges -> validation error strings; missing fields handled safely; mobile browser render not run | **PARTIALLY VERIFIED** *(Logic PASS; mobile render NOT VERIFIED)* |

---

## 5. Code Quality & Engineering Review (Part 9)

### Strengths
1. **Clean separation of pure domain logic:** `src/utils/candidateUtils.js` holds pure, unit-tested functions (`filterCandidates`, `sortCandidates`, `paginateItems`, `validateFilterConditions`) cleanly decoupled from React UI.
2. **Accurate data modeling:** Storing `currentStage` inside each entry of `jobsAssociated[]` and enforcing same-entry `Job + Stage` coupling in `matchesAndGroup()` solves the hardest requirement in the prompt.
3. **Readable, modular components:** Small focused components (`ExpandableList`, `InlineSalaryEditor`, `StageEditor`, `BulkActionBar`, `Pagination`) without unnecessary third-party bloat.
4. **Automated unit tests:** `tests/candidateUtils.test.mjs` covers 16 thoughtful test cases with an independent hand-crafted fixture.

### Issues & Anti-Patterns Found
1. **Impure state updaters reading mutated local variables (`src/App.jsx` lines 329–345, 348–408):** Both `handleToggleReviewed` (`nextStatus`) and `handleBulkChangeStage` (`updatedCount`, `skippedCount`) mutate local variables inside `setCandidates(prev => ...)` and read them immediately after the call.
2. **Dead / unreachable state (`appliedReviewFilter` in `src/App.jsx` line 73):** Filter logic and removal chips exist, but no UI sets `"reviewed"` or `"pending"`.
3. **Oxlint purity warning (`src/Welcome.jsx` line 63):** `new Date().getFullYear()` called directly inside render.
4. **Unused devDependencies (`package.json`):** `@types/react` and `@types/react-dom` are installed but unused (no TypeScript).
5. **Unmemoized `CandidateTable` / inline `onClearSelection` (`src/App.jsx` line 598):** Minor, since `CandidateRow` IS memoized and only 25–100 rows render.

---

## 6. Priority-Based Fix List & Final Readiness Assessment (Part 13)

### Priority-Based Fix List

| Priority | Issue | Exact File / Location | Recommended Correction |
|---|---|---|---|
| **CRITICAL** | Side-effects inside `setCandidates` updater (`updatedCount`, `skippedCount`, `nextStatus`) can misreport `0` updates in React 19 or double-count in `StrictMode`. | `src/App.jsx` (`handleBulkChangeStage` lines 348–408, `handleToggleReviewed` lines 329–345) | Compute `updatedCount`/`skippedCount` and `nextStatus` synchronously from `candidates` *before* `setCandidates(...)`, keeping the updater function pure. |
| **HIGH** | Dead `appliedReviewFilter` state (`"all"` only; no UI control to filter Reviewed / Pending). | `src/App.jsx` (line 73), `src/components/FilterBuilder.jsx` | Add a Review Status selector in `FilterBuilder.jsx` (or remove the dead state and chip branches). |
| **HIGH** | Clicking middle cells of a table row (`Company`, `Applied Date`) does not open Candidate Profile Modal. | `src/components/CandidateRow.jsx` (line 20) | Add `onClick={() => onOpenProfile(candidate)}` on `<tr>` (existing `e.stopPropagation()` on interactive cells already protects controls) + `cursor: pointer`. |
| **MEDIUM** | Stale `selectedIds` when inline editing removes a candidate from `filteredCandidates`. | `src/App.jsx` (`handleUpdateJobStage`, `handleUpdateSalary`) | Prune `selectedIds` against `filteredCandidates` or remove edited ID if no longer matched. |
| **MEDIUM** | Modal lacks focus trap & focus restoration; sort headers lack `aria-sort`. | `src/components/CandidateProfileModal.jsx`, `src/components/CandidateTable.jsx` | Trap `Tab` inside modal, restore opener focus on close, add `aria-sort` to sorted `<th>`. |
| **MEDIUM** | Education field is displayed but not filterable or searchable. | `src/utils/candidateUtils.js` (`FIELD_OPTIONS`, `filterCandidates`) | Add `education` to global search and optionally `FIELD_OPTIONS`. |
| **LOW** | `oxlint` purity warning (`new Date().getFullYear()` in render) & unused `@types/*` packages. | `src/Welcome.jsx` (line 63), `package.json` | Hoist `const CURRENT_YEAR = new Date().getFullYear()` outside component; remove unused `@types/*` or keep for IDE types. |

### Overall Assignment Readiness
- **Does it satisfy the problem statement?** **Mostly Yes — strong core architecture, 1 critical React state bug and 2–3 high-visibility UX gaps to fix before submission.**
- **Readiness Verdict:** **Near-Ready (Fix Critical + High items first).** The core engineering — especially per-job `currentStage`, coupled `Job + Stage` DNF filtering, draft vs. applied filter separation, pagination over 2,500 records, `View More / View Less`, and `16/16` unit tests — is genuinely above average for an internship submission.
- **What an interviewer will notice immediately:**
  1. Positive: Clean UI, realistic 2,500-record dataset with edge cases, proper job-stage data modeling, and working AND/OR filter builder.
  2. Risky if tested live: Clicking `Bulk Change Stage` or `Mark as Reviewed` could show an erroneous toast (`0 updated` or doubled counts in dev StrictMode) due to the `setCandidates` updater side-effect bug; clicking the middle of a table row doesn't open the modal; and live browser testing must be performed by you manually before submitting.
- **Top 4 Pre-Submission Actions:**
  1. Fix `handleBulkChangeStage` and `handleToggleReviewed` in `src/App.jsx` so counts are computed outside `setCandidates`.
  2. Add row-level `onClick` on `<tr>` in `CandidateRow.jsx` (or clarify click targets).
  3. Wire a Review Status filter control in `FilterBuilder.jsx` (or remove dead `appliedReviewFilter` code).
  4. Manually click through all 8 workflows in Chrome/Edge (`npm run dev`) to verify visual layout, inline editing, bulk actions, and modal behavior end-to-end.
