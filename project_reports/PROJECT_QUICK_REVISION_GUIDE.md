# Quick Revision Guide (Day-Before Interview Sheet) — HireLoom

## 1. 60-Second Project Introduction (Speak Naturally)
> *"I built **HireLoom**, a React frontend application for managing and searching 2,500+ recruitment candidates. Legacy recruitment tables struggle when recruiters combine multiple filters, edit fields inline, update batches of candidates, or handle applicants with multiple jobs at different stages.*
> *To solve that, I separated the workspace into a **Filter View** for building multi-condition AND/OR queries with draft-vs-applied isolation, and a paginated **Data Table View** supporting sorting, inline salary and per-job stage editing, bulk stage updates scoped to a target job, `View More / View Less` for long lists, and a synced Candidate Profile Modal. All domain logic sits in pure tested utilities with React `useMemo`, `useCallback`, and `React.memo` keeping UI updates smooth."*

---

## 2. Problem Statement & Main Features
- **Goal:** Let recruiters efficiently search, filter, sort, edit, and bulk-manage large candidate volumes using frontend state (no backend required).
- **Core Features Implemented:**
  - **2,500 deterministic mock candidates** (`Mulberry32` PRNG) with realistic edge cases (missing fields, 0–7 jobs, 2–6 education records, long names/emails).
  - **Filter View:** Global search + dynamic multi-condition `AND`/`OR` builder across 8 fields with explicit `Apply Filters` / `Search & View Data Table` buttons.
  - **Data Table View:** Displays all 9 required fields, sortable by `Name`, `Applied Date`, `Expected Salary` (asc/desc), paginated (`10`, `25`, `50`, `100` rows/page), with accurate footer counts (`Showing 1–25 of 2,500 candidates · 0 selected`).
  - **Inline Editing:** Validated `InlineSalaryEditor` + per-job `StageEditor` dropdowns.
  - **Bulk Actions:** Per-page select-all (`indeterminate` checkbox), `Bulk Change Stage` (scoped strictly to `targetJobId`), and `Mark as Reviewed`.
  - **View More / View Less:** `ExpandableList` collapses >2 items and scrolls >4 items independently per cell.
  - **Candidate Profile Modal:** Live-synced via `profileCandidateId` lookup; supports inline edits, review toggle, and interview scheduling.
  - **Bonus Views:** `DashboardOverview`, `JobsPipelineView`, `InterviewScheduleView`.

---

## 3. Actual Technology Stack

| Technology | Version | Role in Project |
|---|---|---|
| **React / React DOM** | `19.3.1` | Component UI, lifted state, `useMemo`, `useCallback`, `useEffect`, `useRef`, `memo` |
| **Lucide React** | `1.92.0` | SVG UI icons |
| **Vite + @vitejs/plugin-react** | `6.4.6` / `4.7.0` | Dev HMR server & Rollup production bundler (`92.10 kB` gzipped JS) |
| **Vanilla CSS3** | Standard | Design tokens (`:root` variables), Grid/Flexbox, responsive `@media` breakpoints |
| **Oxlint** | `1.98.0` | Static linting (`react/rules-of-hooks`, `react/only-export-components`) |
| **Node Test Runner** | `node --test` | 16/16 passing unit tests for `candidateUtils.js` & `mockCandidates.js` |
| *Unused devDependencies* | `@types/react` `19.3.4`, `@types/react-dom` `19.3.0` | Installed from Vite template; TypeScript is **not** used |

---

## 4. Architecture, Files & State Cheat Sheet

**Pipeline:** `candidates (2,500)` $\rightarrow$ `filterCandidates()` (`useMemo`) $\rightarrow$ `sortCandidates()` (`useMemo`) $\rightarrow$ `paginateItems()` (`useMemo`) $\rightarrow$ `CandidateRow` (`React.memo`).

### Important Files & Components
- `src/App.jsx` — Root state container, page switcher (`page`), data pipeline, and all mutation handlers.
- `src/data/mockCandidates.js` — `generateMockCandidates(2500)`, `JOB_CATALOG` (10 jobs), `APPLICATION_STAGES` (8 stages).
- `src/utils/candidateUtils.js` — `validateFilterConditions`, `splitConditionsIntoOrGroups`, `matchesAndGroup`, `filterCandidates`, `sortCandidates`, `paginateItems`, `getOrderedJobs`.
- `src/components/FilterBuilder.jsx` & `FilterCondition.jsx` — Draft query builder + active filter chips.
- `src/components/DataTableView.jsx`, `CandidateTable.jsx`, `CandidateRow.jsx` — Table UI, sort controls, row rendering.
- `src/components/BulkActionBar.jsx`, `Pagination.jsx`, `ExpandableList.jsx`, `InlineSalaryEditor.jsx`, `StageEditor.jsx`, `CandidateProfileModal.jsx`.
- `tests/candidateUtils.test.mjs` — 16 unit tests (100% passing).

### Key State Variables (`App.jsx`)
`candidates` (2,500 array), `searchInput` & `draftConditions` (builder draft), `appliedSearch` & `appliedConditions` (committed query), `sortConfig` (`{ field: "name", direction: "asc" }`), `currentPage` (`1`), `pageSize` (`25`), `selectedIds` (`Set`), `profileCandidateId` (`null | string`), `toast`.

---

## 5. Top 5 Technical Decisions & Top 5 Challenging Areas

### 5 Most Important Technical Decisions
1. **Job-scoped `currentStage`:** Stored `currentStage` inside each `jobsAssociated[]` object rather than one flat stage on the candidate.
2. **Draft vs. Applied state split:** Prevents half-typed filters from flickering the table before clicking Apply/Search.
3. **Pure domain utilities (`candidateUtils.js`):** Keeps filter/sort/pagination testable in Node (`16/16` tests) independent of React.
4. **Client-side pagination (`25` rows default) + `React.memo(CandidateRow)`:** Caps DOM nodes to 25–100 rows instead of rendering 2,500 `<tr>` nodes.
5. **Single source of truth via `profileCandidateId`:** Looking up `candidates.find(...)` avoids stale copies between table and modal.

### 5 Most Challenging Implementation Areas
1. **`matchesAndGroup` Job + Stage coupling:** Ensuring `Job = X AND Stage = Y` matches the **same** job entry in `jobsAssociated`.
2. **DNF (`AND` / `OR`) precedence:** Splitting conditions on `OR` boundaries (`splitConditionsIntoOrGroups`) so `A AND B OR C AND D` works predictably.
3. **Missing-value edge cases:** Excluding `""`/`null` from negative text filters (`is_not`, `not_contains`) and forcing missing dates/salaries to the bottom in both sort directions.
4. **Nested event isolation:** Using `e.stopPropagation()` on checkboxes, `<select>`, salary inputs, and `View More` buttons.
5. **Target-job-scoped bulk stage updates:** Only updating the chosen `jobId` inside `jobsAssociated` and skipping candidates without that job.

---

## 6. React Concepts & JavaScript Methods Used
- **React:** State Lifting, One-Way Data Flow, Controlled Components, `useState` (lazy init), `useMemo`, `useCallback`, `React.memo`, `useEffect` (Escape listener + cleanup), `useRef` (`toastTimerRef`), callback `ref` (`el.indeterminate`).
- **JavaScript:** `.map()`, `.filter()`, `.reduce()`, `.sort()` (on cloned `[...arr]`), `.some()`, `.every()`, `.find()`, `Set` (`O(1)` lookup), `Number.isFinite()`, `Intl`/`toLocaleString("en-IN")`, `Mulberry32` seeded PRNG.

---

## 7. Performance Approach & Measured Benchmarks
- **Strategy:** Client-side pagination (`10/25/50/100` rows) + `useMemo` pipeline + `useCallback` + `React.memo(CandidateRow)`.
- **Measured Node timings (`verify_workflows.mjs`):**
  - `2,500` records: generate `12.8 ms`, filter `5.5 ms`, sort `9.3 ms`.
  - `100,000` records: generate `610.5 ms`, filter `89.7 ms`, sort by name (`localeCompare`) `470.1 ms` (bottleneck: replace with cached `Intl.Collator` + Web Worker / server pagination).

---

## 8. Current Limitations & Top Pre-Submission Fixes
1. **CRITICAL BUG (`App.jsx`):** `handleBulkChangeStage` and `handleToggleReviewed` mutate `updatedCount`/`nextStatus` inside `setCandidates(prev => ...)` and read them right after—risking `0` counts in React 19 deferred renders or doubled counts in `StrictMode`. **Fix:** compute counts from `candidates` *before* `setCandidates`.
2. **Dead state (`App.jsx:73`):** `appliedReviewFilter` has filter/chip code but no UI dropdown to select `"reviewed"` / `"pending"`.
3. **Row click (`CandidateRow.jsx:20`):** Clicking `Company` or `Applied Date` cells doesn't open the profile modal—only the `Candidate` button and `Eye` icon do.
4. **Education not filterable:** Displayed with `View More / View Less`, but missing from `FIELD_OPTIONS` and global search.
5. **Accessibility polish:** Modal lacks keyboard focus trap / focus restoration; sort `<th>` lacks `aria-sort`; `Welcome.jsx:63` triggers 1 `oxlint` purity warning (`new Date().getFullYear()`).

---

## 9. Quick FAQ
- **Why pagination instead of virtualization?** Pagination keeps DOM nodes to 25–100 with simple page navigation; virtualization (`@tanstack/react-virtual`) would be the next step for infinite scrolling 1,000+ rows.
- **How does Edit -> Sort stay in sync?** Editing updates `candidates` immutably, which invalidates `filteredCandidates`, `sortedCandidates`, and `pagination` `useMemo` hooks automatically.
- **What happens when filters change after selection?** `commitFilters` and filter-clear handlers reset `selectedIds` to `new Set()`.

---

## 10. Do NOT Misrepresent During the Interview
- **DO NOT say** the app uses virtual scrolling (`react-window` / `@tanstack/react-virtual`) — it uses **client-side pagination** + `React.memo`.
- **DO NOT say** data persists across page reloads — all state is **in-memory** and resets to the seeded 2,500 records on refresh.
- **DO NOT say** Education or Review Status can be filtered in the UI right now — `Education` isn't in `FIELD_OPTIONS`, and `appliedReviewFilter` has no UI trigger yet.
- **DO NOT say** live Chrome browser E2E tests were executed if you haven't run them manually yet — only `npm test` (`16/16` unit tests), `npm run lint`, `npm run build`, and Node pipeline benchmarks were executed here.
- **DO NOT claim** TypeScript is used — `@types/react` and `@types/react-dom` are unused `devDependencies` in a plain JS/JSX project.
