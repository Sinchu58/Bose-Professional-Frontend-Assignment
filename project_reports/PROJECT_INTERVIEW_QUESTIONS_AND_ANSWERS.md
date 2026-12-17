# Technical Interview Questions & Answers — HireLoom (`candidate-flow`)

**Target Role:** Software Development Intern – Frontend  
**Preparation Format:** Every answer is grounded directly in the actual HireLoom codebase. Key questions include a **Quick Interview Answer (20–40s)** for speaking aloud and a **Detailed Explanation** for follow-ups.

---

## Category A – Project Introduction (Questions 1–10)

### 1. Explain your project.
**Quick Answer:** HireLoom is a React-based Candidate Management workspace designed for recruiters to search, filter, sort, edit inline, and run bulk actions across 2,500 candidate records. It separates a structured multi-condition **Filter View** from a paginated **Data Table View**, handles per-job application stages, and keeps all edits synchronized across the table, bulk bar, dashboard, and candidate profile modal.  
**Detailed Explanation:** The root container (`src/App.jsx`) holds 2,500 deterministically generated candidate objects (`generateMockCandidates()` in `src/data/mockCandidates.js`) and derives the displayed table through a three-stage memoized pipeline: `filterCandidates()` -> `sortCandidates()` -> `paginateItems()` in `src/utils/candidateUtils.js`.

### 2. What problem does it solve?
**Quick Answer:** Traditional recruitment tables break down when recruiters try to combine multiple filters, edit fields without opening new pages, update dozens of candidates at once, or display candidates who applied to multiple jobs at different stages. HireLoom solves those problems in a single responsive frontend workspace without needing backend round-trips.  
**Detailed Explanation:** Specifically, it prevents false positives when filtering by job and stage together, isolates draft filter edits from live table results until submitted, limits DOM rendering via pagination (25 rows default), and collapses long job/education lists with `ExpandableList`.

### 3. Why did you structure the project into Filter View and Data Table View?
**Quick Answer:** Separating the query builder (`FilterBuilder.jsx`) from the result grid (`DataTableView.jsx`) keeps complex AND/OR filter construction uncluttered while giving the data table maximum horizontal space. At the same time, active filter chips remain visible and removable directly inside the Data Table View.  
**Detailed Explanation:** Both views share state lifted in `App.jsx` (`appliedSearch`, `appliedConditions`, `draftConditions`). Recruiters can compose multi-line rules in `FilterBuilder`, preview matching counts, click **Search & View Data Table**, and still tweak or clear active chips without leaving the table.

### 4. Who are the intended users?
**Quick Answer:** Recruiters, talent acquisition specialists, and hiring managers reviewing high-volume applicant pipelines—primarily on desktop screens, with responsive drawer support for tablets and mobile devices.

### 5. What are the main features?
**Quick Answer:** A multi-condition AND/OR Filter View with global search, a paginated and sortable Data Table (2,500 records), inline editing for expected salary and per-job stages, bulk stage updates and review marking, per-row `View More / View Less` expansion, a synced Candidate Profile Modal, plus an Analytics Dashboard, Recruitment Pipeline view, and Interview Scheduler.

### 6. What was your contribution / architectural focus?
**Quick Answer:** I built the frontend architecture using React 19, Vite, and pure JavaScript utilities: designing the nested candidate-job data model, writing the DNF filter engine (`matchesAndGroup`), implementing inline/bulk state updates, adding client-side pagination with memoization, and writing 16 unit tests in `tests/candidateUtils.test.mjs`.

### 7. What was the most challenging part?
**Quick Answer:** Correctly coupling `Job Associated` and `Current Stage` inside multi-condition filters. Because one candidate can apply to multiple jobs—each in a different stage—naive filtering would match a candidate who is *Hired* for Job A and only *Applied* to Job B when searching `Job = B AND Stage = Hired`.  
**Detailed Explanation:** In `src/utils/candidateUtils.js` (`matchesAndGroup`, lines 266–328), when positive `job` rules and `currentStage` rules appear in the same AND-group, I evaluate `jobs.some(app => app.jobTitle === posJob.value && stagePredicate(app.currentStage))` so both conditions must hold on the **exact same** job application entry.

### 8. What did you learn from building this?
**Quick Answer:** I learned how important data modeling is before writing UI—storing `currentStage` per job object simplified inline editing, bulk updates, and filtering. I also learned how `React.memo`, `useMemo`, and `useCallback` work together to prevent unnecessary row re-renders, and why pure state updaters matter in React 19 `StrictMode`.

### 9. What would you improve before shipping to production?
**Quick Answer:** First, fix a React state-updater anti-pattern in `handleBulkChangeStage` and `handleToggleReviewed` (`App.jsx`) where counts are computed inside `setCandidates(prev => ...)`. Second, wire up a UI control for the currently unused `appliedReviewFilter` state, add `Education` filtering, add row-level click and focus-trapping to the profile modal, and move filtering/sorting to a backend API or Web Worker for 100k+ records.

### 10. How is this application useful in a real recruitment environment?
**Quick Answer:** A recruiter can open Filter View, query e.g. *"Frontend Developer in Interview stage with expected salary under 15L"*, sort by Applied Date, review top candidates inline, open profiles to schedule interviews, and bulk-advance shortlisted candidates for that exact role without accidentally mutating their applications to other roles.

---

## Category B – Technology Stack (Questions 11–18)

### 11. Why did you choose React (`19.3.1`)?
**Quick Answer:** React's declarative UI model and one-way data flow fit data-heavy apps where one state change (like editing a salary or applying filters) must consistently update KPIs, active chips, sorted rows, footer counts, and open modals simultaneously.

### 12. What is Vite (`6.4.6`) and why use it?
**Quick Answer:** Vite is a modern frontend build tool that serves native ES modules during development for near-instant Hot Module Replacement (HMR) and bundles production assets with Rollup. In my project (`vite.config.js`), `@vitejs/plugin-react` handles JSX compilation via Oxc.

### 13. Why did you use vanilla CSS instead of Tailwind CSS or a UI library like MUI?
**Quick Answer:** Using vanilla CSS with CSS custom properties (`src/index.css`) gave me full control over the table layout, horizontal scroll (`min-width: 920px`), responsive breakpoints, and color tokens (`--sage-600`, `--champagne-50`) while keeping the production JS bundle small (`92.10 kB` gzipped) and avoiding library lock-in.

### 14. What external libraries are used in the project?
**Quick Answer:** Only `react` (`19.3.1`), `react-dom` (`19.3.1`), and `lucide-react` (`1.92.0`) for runtime dependencies, plus `vite`, `@vitejs/plugin-react`, and `oxlint` for development. I also have `@types/react` and `@types/react-dom` in `devDependencies` from the Vite template, though TypeScript itself is not used.

### 15. Could you implement the table, filtering, and icons without external libraries?
**Quick Answer:** The table, filtering, sorting, and pagination are *already* implemented without any table/state/form library—pure JavaScript in `candidateUtils.js`. The only runtime helper library is `lucide-react` for SVG icons, which could easily be replaced with inline `<svg>` components.

### 16. Why did you use `node --test` instead of Jest or Vitest?
**Quick Answer:** Because `src/utils/candidateUtils.js` and `src/data/mockCandidates.js` are pure ES modules with zero DOM/React dependencies, Node's built-in `node:test` and `node:assert/strict` run all 16 unit tests in ~235 ms with zero extra test framework dependencies.

### 17. What happens when `npm run build` runs for production?
**Quick Answer:** Vite bundles and tree-shakes all ES modules, transforms JSX into `React.createElement` / `jsx` calls, bundles CSS into a single hashed stylesheet (`dist/assets/index-*.css`, ~35.7 kB), minifies JS (`dist/assets/index-*.js`, ~307 kB / ~92 kB gzip), copies `public/` assets, and outputs `dist/index.html`.

### 18. Why isn't `react-router-dom` used for navigation?
**Quick Answer:** The workspace switches between views (`welcome`, `dashboard`, `filter`, `table`, `recruitment`, `schedule`) using a single `page` state variable in `App.jsx`. It is simple for an in-memory SPA, though a limitation is that browser Back/Forward buttons and deep-linked URLs are not supported without adding React Router.

---

## Category C – Frontend & React Fundamentals (Questions 19–28)

### 19. How do parent and child components communicate in your project?
**Quick Answer:** Through **one-way data flow** and **state lifting**. `App.jsx` owns shared state (`candidates`, `appliedConditions`, `sortConfig`, `selectedIds`) and passes data down as props while passing callbacks (`onUpdateSalary`, `onBulkChangeStage`) down to children to request state updates.

### 20. Where do you use local component state instead of lifted state in `App.jsx`?
**Quick Answer:** Only for UI-local concerns that other components don't need: `expanded` in `ExpandableList.jsx`, `isEditing`/`draft`/`error` in `InlineSalaryEditor.jsx`, `targetJobId`/`targetStage` in `BulkActionBar.jsx`, and `candidateQuery`/`formError` in `InterviewScheduleView.jsx`.

### 21. What is a controlled component? Give two examples from your code.
**Quick Answer:** A controlled component is a form element whose value is driven by React state via `value` and updated via `onChange`. Examples: the global search input in `FilterBuilder.jsx` (`value={searchInput}`) and the stage `<select>` in `StageEditor.jsx` (`value={stage}`).

### 22. How do you use `useMemo` and what would happen without it?
**Quick Answer:** In `App.jsx`, `useMemo` caches `filteredCandidates`, `sortedCandidates`, `pagination`, and `profileCandidate`. Without it, any unrelated state update in `App.jsx`—like typing one character into `searchInput` or dismissing a `toast`—would re-filter and re-sort all 2,500 candidates on every keystroke.

### 23. How do `useCallback` and `React.memo` work together in `CandidateRow`?
**Quick Answer:** `CandidateRow.jsx` is wrapped in `React.memo`, which skips re-rendering a row if its props haven't shallowly changed. For that to work, the handler props passed from `App.jsx` (`handleToggleSelect`, `handleUpdateJobStage`, `handleUpdateSalary`, `handleOpenProfile`) are wrapped in `useCallback` so their function references stay identical across renders.

### 24. Why do you use `useRef` for `toastTimerRef` instead of `useState`?
**Quick Answer:** Storing the `setTimeout` ID in `useRef` (`toastTimerRef.current`) lets us cancel an earlier timer via `window.clearTimeout` when two toasts fire back-to-back, without triggering an extra component re-render just for storing a timer ID.

### 25. How is `useEffect` used in `CandidateProfileModal.jsx`?
**Quick Answer:** It attaches a `keydown` listener on `window` to close the modal when `Escape` is pressed, and returns a cleanup function `() => window.removeEventListener("keydown", onKeyDown)` so the listener doesn't leak after the modal unmounts.

### 26. Why is `key` important in list rendering, and what keys do you use?
**Quick Answer:** React uses `key` to match list elements across renders so local state (like `ExpandableList`'s `expanded`) and DOM focus stay attached to the right item. I use `candidate.id` on `CandidateRow`, `job.jobId` on job items, and `condition.id` on filter rows—never array index for reorderable/filterable lists (only for static per-candidate `education` items as `${candidate.id}-edu-${idx}`).

### 27. What does `<StrictMode>` in `src/main.jsx` do?
**Quick Answer:** In development mode, `<StrictMode>` intentionally double-invokes component render bodies, state initializers, and state updater functions to expose impure logic or missing effect cleanups. That's actually how our code audit caught the side-effect issue inside `setCandidates` updaters in `App.jsx`!

### 28. Why do you use `e.stopPropagation()` in `ExpandableList`, `StageEditor`, and `InlineSalaryEditor`?
**Quick Answer:** `e.stopPropagation()` stops a click event from bubbling up to ancestor DOM nodes. In table rows and modal backdrops, it ensures clicking a checkbox, `<select>`, salary edit button, or `View More` link only runs that control's handler and doesn't accidentally trigger outer container clicks.

---

## Category D – Project Implementation (Questions 29–38)

### 29. Walk through the candidate data structure in `mockCandidates.js`.
**Quick Answer:** Each candidate has scalar fields (`id`, `numericId`, `name`, `email`, `mobileNumber`, `currentCompany`, `location`, `experienceYears`, `appliedDate`, `expectedSalary`, `reviewed`) and two nested arrays: `jobsAssociated` (`{ jobId, jobTitle, currentStage }[]`) and `education` (`{ qualification, institution, graduationYear }[]`). Crucially, `currentStage` lives inside each job object, not at the candidate root.

### 30. How does your app separate draft filters from applied filters?
**Quick Answer:** `App.jsx` keeps `searchInput` and `draftConditions` for the Filter View builder, and separate `appliedSearch` and `appliedConditions` for `filterCandidates()`. Typing or adding conditions never alters the table until `commitFilters()` validates `draftConditions` and copies valid rules into `appliedConditions`.

### 31. How does AND / OR combination work in `FilterBuilder`?
**Quick Answer:** `splitConditionsIntoOrGroups()` implements Disjunctive Normal Form (AND binds tighter than OR). Whenever a condition at index `> 0` has `combinator === "OR"`, it starts a new AND-group. A candidate passes if *any* group matches (`orGroups.some(...)`), and a group passes if *all* its rules match (`matchesAndGroup`).

### 32. Explain how sorting handles missing values and tie-breaking.
**Quick Answer:** In `sortCandidates()` (`candidateUtils.js`), missing `appliedDate` (`""`) and non-finite `expectedSalary` (`null`) are checked *before* applying the direction multiplier `dir`, returning `1` or `-1` so missing values always stay at the bottom whether sorting ascending or descending. Equal values fall back to `a.numericId - b.numericId`.

### 33. How does `InlineSalaryEditor` validate input?
**Quick Answer:** When Save or `Enter` is pressed (`handleSave`), it trims the draft string, parses `Number(trimmed)`, and rejects empty strings, `NaN`/`Infinity`, values `<= 0`, or values `> 100,000,000`, displaying `"Enter a valid positive amount."`. Valid numbers are rounded with `Math.round(parsed)` and passed to `onSave`.

### 34. How does `BulkActionBar` avoid overwriting stages of unrelated jobs?
**Quick Answer:** `BulkActionBar` requires selecting a specific `targetJobId` from `JOB_CATALOG` alongside `targetStage`. In `handleBulkChangeStage`, it checks `candidate.jobsAssociated.some(job => job.jobId === targetJobId)`—only that specific job entry is updated, and candidates who didn't apply to `targetJobId` are skipped rather than modified.

### 35. How does `View More / View Less` handle very long lists?
**Quick Answer:** `ExpandableList` initially renders `items.slice(0, 2)` and shows `"View More (+N)"`. Clicking toggles `expanded` to show all items (`"View Less"`). When `expanded && items.length > 4`, it adds `.expandable-scroll` (`max-height: 190px; overflow-y: auto`) so a candidate with 7 jobs or 6 degrees doesn't distort the entire table height.

### 36. How does `CandidateProfileModal` stay in sync with the Data Table?
**Quick Answer:** `App.jsx` stores only `profileCandidateId` (not a cloned candidate object) and computes `profileCandidate = candidates.find(c => c.id === profileCandidateId)`. Both the table row and modal call the exact same `handleUpdateJobStage` and `handleUpdateSalary` callbacks, so any edit reflects immediately in both places.

### 37. How does `getOrderedJobs` improve UX when filtering by job or stage?
**Quick Answer:** If a candidate has 5 jobs and the user filtered for `"Frontend Developer"`, `getOrderedJobs()` (`candidateUtils.js` lines 445–466) scores and sorts matching jobs to the top of the cell so the matched job appears within the first 2 visible items before clicking `View More`.

### 38. How do footer counts stay accurate across filtering, sorting, and pagination?
**Quick Answer:** `Pagination.jsx` receives `totalMatching={sortedCandidates.length}`, `startItem={pagination.startItem}`, `endItem={pagination.endItem}`, and `selectedCount={selectedIds.size}`. Because `paginateItems()` clamps `safePage` and computes `startIndex + 1` to `Math.min(startIndex + pageSize, items.length)`, `"Showing 1–25 of 2,500 candidates · 0 selected"` is always derived from current state.

---

## Category E – JavaScript & Logic (Questions 39–46)

### 39. How do you immutably update a nested job stage inside `candidates`?
**Quick Answer:** In `handleUpdateJobStage`, I map `candidates` to find the matching `candidate.id`, spread `{ ...candidate }`, and map `candidate.jobsAssociated` to spread `{ ...job, currentStage: nextStage }` only for the matching `job.jobId`. Non-matching candidates and non-matching jobs keep their exact object references.

### 40. Why do you clone `[...candidates].sort(...)` in `sortCandidates` instead of calling `candidates.sort(...)`?
**Quick Answer:** `Array.prototype.sort()` mutates the array in place! Mutating `filteredCandidates` or React state directly causes subtle bugs and breaks React's reference-based change detection. Cloning with spread `[...candidates]` keeps `sortCandidates()` pure.

### 41. Explain how `DashboardOverview` uses `Array.reduce()` and `for...of` loops.
**Quick Answer:** `DashboardOverview.jsx` uses `.reduce()` on `APPLICATION_STAGES` and `JOBS` to initialize zeroed count maps (`stageCounts`, `jobCounts`), then iterates `candidates` and `c.jobsAssociated` in a single pass to compute active applications, interview count, hired count, and top 5 jobs.

### 42. How does mobile number search match both formatted (`+91 98234 56789`) and raw digits (`9823456789`)?
**Quick Answer:** Both `filterCandidates` (global search) and `evaluateSingleScalarCondition` normalize phone strings with `.replace(/[\s()-]/g, "").toLowerCase()`. For positive operators, it returns `directMatch || compactMatch`; for negative operators (`not_contains`, `is_not`), it requires `directMatch && compactMatch`.

### 43. Why does `evaluateTextOperator` return `false` for empty candidate values even on `is_not` / `not_contains`?
**Quick Answer:** Line 156 of `candidateUtils.js` checks `if (!candidateText || !target) return false;`. Without that guard, a candidate with `currentCompany: ""` would match `"Current Company is not Google"`, polluting negative queries with missing-data records.

### 44. Why did you use `new Set()` for `selectedIds` instead of an array?
**Quick Answer:** A `Set` guarantees uniqueness and gives O(1) lookup (`selectedIds.has(candidate.id)`) for every rendered row, as well as O(1) `.add()` / `.delete()` when toggling selection, whereas `Array.includes()` is O(N). Note that in React state we still create `new Set(prev)` on updates so React sees a new reference.

### 45. Explain `createSeededRng` in `mockCandidates.js`. What problem does it solve?
**Quick Answer:** `createSeededRng(20261216)` implements a deterministic Mulberry32 pseudo-random number generator. Using a fixed seed instead of `Math.random()` ensures all 2,500 candidates—and edge cases like `CAND-0004` or `CAND-0102`—are identical across page reloads and unit tests.

### 46. How does `paginateItems` prevent an out-of-range page bug when filters shrink results?
**Quick Answer:** If the user is on Page 10 and applies a filter returning only 12 rows, `paginateItems` computes `totalPages = Math.max(1, Math.ceil(items.length / pageSize))` and clamps `safePage = Math.min(Math.max(1, page), totalPages)` so the table renders Page 1 instead of a blank out-of-bounds slice.

---

## Category F – Performance & Large Data Handling (Questions 47–53)

### 47. How does your application currently handle thousands of candidates?
**Quick Answer:** Primarily through **client-side pagination** (`paginateItems` rendering 25 rows by default, up to 100) combined with `useMemo` on the filter/sort/slice pipeline, `useCallback` on handlers, and `React.memo` on `CandidateRow`. Note that it does **not** use virtual scrolling.

### 48. What is the difference between pagination and virtualization?
**Quick Answer:** Pagination divides records into discrete pages (`Page 1 of 100`) and mounts only one page (`25` rows) in the DOM. Virtualization (`react-window`, `@tanstack/react-virtual`) keeps a single continuous scrollbar but dynamically mounts only the ~15–20 rows currently visible in the viewport plus a small overscan buffer.

### 49. What is lazy loading, and is it used in your project?
**Quick Answer:** Lazy loading defers fetching data or loading code chunks (`React.lazy()`) until needed. Currently, my project generates all 2,500 mock records synchronously on mount (`useState(() => generateMockCandidates())`) and bundles all 5 views together, so lazy loading is **not** currently implemented—it's a clear future optimization.

### 50. When can `useMemo` or `React.memo` actually hurt or do nothing?
**Quick Answer:** Wrapping tiny primitives in `useMemo` wastes comparison overhead, and `React.memo` becomes useless if the parent passes newly created inline arrow functions (`() => ...`) or new object literals as props on every render. In my code, `CandidateRow` benefits from `React.memo` because its 4 callback props use `useCallback`, though `onClearSelection={() => setSelectedIds(new Set())}` on `DataTableView` is inline.

### 51. How did your benchmark perform at 10,000 and 100,000 candidates, and where is the bottleneck?
**Quick Answer:** In Node benchmarks of `candidateUtils.js`, 2,500 records filtered in ~5.5 ms and sorted in ~9.3 ms. At 100,000 records, filtering took ~90 ms, while `sortCandidates` by `name` took **~470 ms** because `String.prototype.localeCompare()` inside `.sort()` re-creates locale collation work on every comparison.

### 52. How would you investigate if the table felt slow?
**Quick Answer:** I would open Chrome DevTools Performance tab and React DevTools Profiler: (1) check if `filterCandidates` or `sortCandidates` is blocking the main thread (>50 ms frame budget), (2) use Profiler "Highlight updates" to see if unrelated state like `toast` re-renders rows, and (3) check DOM node count in Elements if `pageSize` were increased.

### 53. What would happen at 100,000 candidates and how would you fix it?
**Quick Answer:** Generating and storing 100k objects in memory would take ~610 ms on mount, and sorting by name (`localeCompare`) would lag ~470 ms per sort. To scale: (1) replace `localeCompare` with a single cached `new Intl.Collator("en-IN")` instance, (2) move filtering/sorting to a Web Worker or server-side API with cursor pagination, and (3) add virtualization if displaying >100 rows per view.

---

## Category G – Scenario-Based Questions (Questions 54–65)

### 54. A recruiter filters using 3 conditions simultaneously. How does your app handle it?
**Quick Answer:** Suppose they select `Job is Frontend Developer AND Current Stage is Interview AND Expected Salary > 1000000`. They stay in `draftConditions` until clicking Search/Apply. `validateFilterConditions` validates the salary number, `splitConditionsIntoOrGroups` creates one 3-rule AND-group, and `matchesAndGroup` checks scalar salary first and then verifies `jobs.some(app => app.jobTitle === "Frontend Developer" && app.currentStage === "Interview")`—returning 52 exact matches out of 2,500.

### 55. A recruiter selects 20 candidates and changes their stage. What happens internally?
**Quick Answer:** `selectedIds` holds those 20 IDs. In `BulkActionBar`, they pick `targetJobId` and `targetStage`. `handleBulkChangeStage` checks each of the 20 candidates: candidates who applied to `targetJobId` get that specific job's `currentStage` updated immutably; candidates without that job are skipped without touching their other jobs. Then `selectedIds` clears and a toast reports updated/skipped counts. *(Caveat: in the current code, `updatedCount` should be moved outside `setCandidates` updater before submission.)*

### 56. A candidate's expected salary is edited inline. How does the table display the update?
**Quick Answer:** `InlineSalaryEditor` validates the number (`> 0`, `<= 100,000,000`) and calls `onUpdateSalary(id, rounded)`. `App.jsx` updates `candidates`, which automatically triggers `filteredCandidates`, `sortedCandidates`, and `pagination` memos, re-rendering that `CandidateRow` with `formatSalary(rounded)` (e.g. `₹15,50,000`) and resorting/refiltering if active.

### 57. What happens when no candidates match the filters?
**Quick Answer:** `filterCandidates()` returns `[]`, `paginateItems()` returns `{ items: [], safePage: 1, totalPages: 1, startItem: 0, endItem: 0 }`, `CandidateTable` renders `.empty-state` ("No candidates found" + "Clear All Filters" button), and `Pagination` displays `"Showing 0 of 0 candidates"`.

### 58. What happens when a candidate has 15 associated jobs?
**Quick Answer:** `ExpandableList` initially renders only the top 2 jobs (prioritized by `getOrderedJobs` if job/stage filters are active) plus `"View More (+13)"`. Clicking expands all 15 inside `.expandable-scroll` (`max-height: 190px; overflow-y: auto`), keeping the row scrollable without breaking table geometry.

### 59. What happens when sorting is applied after filtering?
**Quick Answer:** `sortedCandidates` depends on `[filteredCandidates, sortConfig]`, so `sortCandidates` runs strictly on the filtered subset (e.g. 52 candidates, not 2,500) and `handleSortChange` resets `currentPage` to `1` so the user starts at the top of the newly sorted filtered results.

### 60. What happens when a selected candidate disappears from filtered results?
**Quick Answer:** If the user changes/clears filters via `commitFilters`, `handleRemoveAppliedCondition`, or `handleClearAllFilters`, `App.jsx` explicitly resets `setSelectedIds(new Set())`. *However*, if a candidate disappears because the user inline-edited its stage/salary while a filter was active, `selectedIds` currently retains that hidden ID—a known edge-case improvement to prune on edit.

### 61. The table becomes slow after 10,000+ candidates. How would you investigate it?
**Quick Answer:** Profile with React DevTools and Chrome Performance tab to distinguish JS compute (`filterCandidates`/`sortCandidates`) from DOM render (`CandidateRow`). With pagination at 25 rows, DOM cost is tiny (~25 `<tr>`), so any spike points to synchronous `sortCandidates` (`localeCompare`) or `DashboardOverview` recalculating on every `candidates` edit.

### 62. How would you add another filter (e.g., Location or Education) without breaking existing filters?
**Quick Answer:** Add `{ value: "location", label: "Location" }` to `FIELD_OPTIONS` and `OPERATORS_FOR_FIELD` in `candidateUtils.js`, add a `case "location"` branch in `evaluateSingleScalarCondition()` (or array `.some()` check for `education`), and render its input/dropdown inside `FilterCondition.jsx`. Existing DNF grouping and validation stay untouched.

### 63. How would you connect this frontend to a backend REST API?
**Quick Answer:** Replace `generateMockCandidates()` with a `fetch` / React Query call in `useEffect` (adding `loading` and `error` states), send `appliedSearch`, `appliedConditions`, `sortConfig`, `currentPage`, and `pageSize` as query/POST parameters for server-side filtering/pagination, and use `PATCH /candidates/:id` and `POST /candidates/bulk-stage` with optimistic updates + rollback on failure.

### 64. What happens when bulk editing fails?
**Quick Answer:** Currently, client-side validation prevents empty selection, missing target job/stage, or zero matching job-holders, displaying a red `ToastNotification` (`type: "error"`) while keeping `selectedIds` intact so the recruiter can adjust their choice. With a REST API, we would catch non-2xx responses, roll back optimistic state, and show an error toast.

### 65. How do you prevent invalid salary values?
**Quick Answer:** In `InlineSalaryEditor`, `handleSave` checks `!trimmed || !Number.isFinite(parsed) || parsed <= 0 || parsed > 100000000` and blocks saving with an inline error message. In `FilterBuilder`, `validateFilterConditions` checks `Number.isFinite` (`>= 0`) and `minNum <= maxNum` before committing filters.

---

## Category H – Limitations & Future Improvements (Questions 66–71)

### 66. What are the current limitations of this project?
**Quick Answer:** (1) All data is in-memory mock data—reloading resets edits/appointments; (2) no backend persistence or auth; (3) Education is displayed but not filterable; (4) `appliedReviewFilter` state has no UI control to set `"reviewed"`/`"pending"`; (5) `setCandidates` updater side-effects in `handleBulkChangeStage`/`handleToggleReviewed` need cleanup; (6) no URL routing or modal focus trap.

### 67. Why wasn't a backend implemented?
**Quick Answer:** The assignment explicitly specifies that backend integration and database persistence are not required—focusing evaluation on frontend state management, complex filtering, table interactions, and large-data UI performance.

### 68. How would you persist candidate updates without a full backend, or with one?
**Quick Answer:** Locally, `localStorage` or `IndexedDB` could persist edits via `useEffect` (with `try/catch` for quota limits). In production, `PATCH` endpoints backed by PostgreSQL with optimistic UI updates and ETag/version conflict checks.

### 69. How would you add authentication and role-based access?
**Quick Answer:** Add a login screen or OAuth/OIDC flow with HTTP-only session cookies or JWTs, store user role (`Recruiter` vs `Hiring Manager`) in React Context, and guard bulk-stage or salary-edit actions based on permissions (enforced on the backend too).

### 70. How would you handle API errors and loading states?
**Quick Answer:** Introduce `isLoading` (render table skeleton rows instead of empty state), `isSubmitting` (disable bulk buttons during in-flight requests to avoid double-submits), `AbortController` to cancel stale filter requests, and retryable error banners.

### 71. What would you change for a production enterprise ATS?
**Quick Answer:** Migrate to TypeScript (removing unused `@types/*` placeholders and gaining compile-time safety), adopt server-side pagination/filtering, use React Router for shareable filtered URLs, add modal focus trapping + `aria-sort`, and add Playwright end-to-end tests alongside the existing unit tests.

---

## Part 11 – Questions About Your Actual Source Code (Questions 72–81)

### 72. Explain `matchesAndGroup` in `src/utils/candidateUtils.js` (lines 266–328).
**File/Function:** `src/utils/candidateUtils.js` -> `matchesAndGroup(candidate, groupRules)`  
```js
if (positiveJobs.length > 0) {
  return positiveJobs.every((posJob) =>
    jobs.some(
      (app) =>
        app.jobTitle === posJob.value &&
        (stageRules.length === 0 || stagePredicate(app.currentStage))
    )
  );
}
```
**Interview Answer:** `matchesAndGroup` splits rules in one AND-group into scalar rules, job rules, and stage rules. Scalar rules short-circuit first. Then if both `job` (`is`) and `currentStage` rules exist, it checks `jobs.some(...)` so both must be true on the **same** job application entry rather than across different jobs a candidate applied to. *(Honest caveat: if two different positive jobs AND two different stages are placed in the same AND-group, `stagePredicate` requires every stage rule to match every job, which returns false.)*

### 73. What bug exists in `handleBulkChangeStage` and `handleToggleReviewed` in `src/App.jsx` (lines 329–408)?
**File/Function:** `src/App.jsx` -> `handleBulkChangeStage`, `handleToggleReviewed`  
```js
let updatedCount = 0;
setCandidates((prev) => prev.map((candidate) => { ... updatedCount += 1; ... }));
if (updatedCount === 0) { showToast("error", ...); return false; }
```
**Interview Answer:** Mutating `updatedCount` or `nextStatus` inside `setCandidates(prev => ...)` and reading it right after is a React anti-pattern. React functional updaters must be pure because React may defer running them until the render phase (leaving `updatedCount === 0` during the handler!) or invoke them twice in `<StrictMode>` (doubling counts). The fix is to compute `updatedCount`/`skippedCount` from `candidates` *before* calling `setCandidates`, keeping the updater pure.

### 74. What does `appliedReviewFilter` do in `src/App.jsx` (line 73), and what is incomplete about it?
**File/State:** `src/App.jsx` -> `const [appliedReviewFilter, setAppliedReviewFilter] = useState("all");`  
**Interview Answer:** `filterCandidates()` supports `"reviewed"` and `"pending"`, and both `FilterBuilder` and `DataTableView` render a chip to clear `appliedReviewFilter`. However, inspecting the codebase shows `setAppliedReviewFilter` is only ever called to reset to `"all"`—there is no UI dropdown yet to set `"reviewed"` or `"pending"`, so it is currently dead/incomplete feature wiring that I should either expose in `FilterBuilder` or remove.

### 75. Why does `CandidateRow.jsx` put `onClick` on a button inside `col-candidate` instead of on `<tr>`?
**File/Component:** `src/components/CandidateRow.jsx` (lines 20–52)  
**Interview Answer:** Putting `onOpenProfile` on explicit buttons (`candidate-profile-trigger` and the Eye icon) avoids accidental modal opens when users click checkboxes, `<select>` stage dropdowns, or `View More`. However, because `<tr>` itself has no `onClick`, clicking blank whitespace in the Company or Date cells doesn't open the modal—adding `onClick` on `<tr>` is safe because all interactive child cells already call `e.stopPropagation()`.

### 76. What happens in `CandidateTable.jsx` (lines 42–44) with the `ref` callback on the header checkbox?
**File/Component:** `src/components/CandidateTable.jsx`  
```jsx
<input type="checkbox" checked={allPageSelected}
  ref={(el) => { if (el) el.indeterminate = somePageSelected; }}
  onChange={onToggleSelectPage} />
```
**Interview Answer:** HTML checkboxes don't have an `indeterminate` HTML attribute—it is only a DOM property (`HTMLInputElement.indeterminate`). Using a callback `ref` sets `el.indeterminate = true` whenever some—but not all—rows on the current page are selected (`somePageSelected`), giving standard tri-state UX.

### 77. Explain why `getOrderedJobs` (`src/utils/candidateUtils.js` lines 445–466) exists.
**Interview Answer:** Since `ExpandableList` collapses `jobsAssociated` to 2 items by default, a candidate with 6 jobs might have their matched job hidden at index 5. `getOrderedJobs` scores each job against active `job` and `currentStage` `is` filters and floats matching jobs to the top so recruiters immediately see *why* the candidate matched.

### 78. What happens if `candidate.expectedSalary` is `null` during sorting AND filtering?
**File/Function:** `src/utils/candidateUtils.js` (`evaluateSingleScalarCondition` line 211, `sortCandidates` line 413)  
**Interview Answer:** In filtering, `!Number.isFinite(candidate.expectedSalary)` immediately returns `false` (even for `< 1000000`, so `null` isn't coerced to `0`). In sorting, `!aValid` returns `1` and `!bValid` returns `-1` before applying `dir`, keeping `null` salaries at the bottom in both ascending and descending sorts.

### 79. Why does `FilterBuilder` have `handleEditAppliedToDraft` (`App.jsx` lines 197–203)?
**Interview Answer:** Because `draftConditions` and `appliedConditions` are separate, a user might clear their draft builder or make messy edits and want to restore whatever filters are currently active on the table. `handleEditAppliedToDraft` clones `appliedConditions` and `appliedSearch` back into draft state.

### 80. What happens in `DataTableView` / `App.jsx` when `handlePageSizeChange` or `handleSortChange` runs on Page 5?
**File/Function:** `src/App.jsx` (lines 238–263)  
**Interview Answer:** Both `handleSortChange` and `handlePageSizeChange` explicitly call `setCurrentPage(1)`. That ensures when the sort order or page size changes, the user is returned to Page 1 instead of staying stranded on Page 5 looking at arbitrary middle records.

### 81. Why did `oxlint` report a warning on `src/Welcome.jsx:63:21`?
**File/Line:** `src/Welcome.jsx` line 63 (`{new Date().getFullYear()}`)  
**Interview Answer:** `oxlint`'s `react/purity` rule flags calling `new Date()` directly inside a component render function because React Compiler expects render to be deterministic/pure. Moving `const CURRENT_YEAR = new Date().getFullYear();` to module scope outside `Welcome` resolves the warning cleanly.
