# Project Technology & Architecture Guide — HireLoom (`candidate-flow`)

**Purpose:** Complete technical reference covering the actual technology stack, folder structure, component architecture, state management, internal feature workflows, React/JavaScript concepts, architecture diagrams, and performance strategy.

---

## 1. Actual Technology Stack Analysis (Part 4)

The project intentionally avoids heavy third-party UI, routing, table, or state libraries and relies on React 19, Vite 6, vanilla CSS, Lucide icons, and Node's built-in test runner.

### 1.1 Summary Table

| Technology | Exact Version | Purpose | Actual Usage in Project | Relevant Files |
|---|---|---|---|---|
| **React** | `19.3.1` | Component UI & state management | Functional components, `useState`, `useMemo`, `useCallback`, `useEffect`, `useRef`, `memo` | `src/main.jsx`, `src/App.jsx`, `src/components/*.jsx` |
| **React DOM** | `19.3.1` | Browser DOM mounting | `createRoot(...).render(<StrictMode><App /></StrictMode>)` | `src/main.jsx` |
| **Lucide React** | `1.92.0` | Crisp SVG icon library | Navigation, sort arrows, edit/save/cancel, search, modal, toast icons | `src/Welcome.jsx`, `src/App.jsx`, `src/components/*.jsx` |
| **Vite** | `6.4.6` | Dev server & production bundler | Fast ES module HMR dev server (`npm run dev`) & Rollup bundle (`npm run build`) | `vite.config.js`, `package.json`, `index.html` |
| **@vitejs/plugin-react** | `4.7.0` | Vite React integration | JSX transform & React Fast Refresh using Oxc | `vite.config.js` |
| **Oxlint** | `1.98.0` | Fast JS/React linter | Enforces `react/rules-of-hooks` and `react/only-export-components` | `.oxlintrc.json`, `package.json` |
| **HTML5** | Standard | App shell & semantic markup | Root mount `<div id="root">`, semantic `<table>`, `<dl>`, `<dialog>` roles | `index.html`, `src/components/*.jsx` |
| **CSS3 (Vanilla)** | Standard | Design tokens & responsive layout | CSS custom properties (`:root`), CSS Grid, Flexbox, `@media` breakpoints | `src/index.css`, `src/App.css`, `src/Welcome.css` |
| **JavaScript (ES2022+)** | Standard | Application & domain logic | Pure array/object transformations, `Set`, `Intl` via `toLocaleString("en-IN")` | `src/utils/candidateUtils.js`, `src/data/mockCandidates.js` |
| **Node Test Runner** | Built-in (`node --test`) | Automated unit testing | 16 assertions in 4 suites testing filters, DNF coupling, sorting, pagination | `tests/candidateUtils.test.mjs`, `package.json` |
| **Browser APIs** | Standard | Timers, events, formatting | `window.setTimeout`, `window.addEventListener("keydown")`, `Number.toLocaleString`, `Date.toLocaleDateString` | `src/App.jsx`, `CandidateProfileModal.jsx`, `candidateUtils.js` |

### 1.2 Installed Dependencies That Are UNUSED
- **`@types/react` (`19.3.4`) & `@types/react-dom` (`19.3.0`):** Listed in `devDependencies` from the default Vite template, **unused at build/runtime** because the project uses `.js`/`.jsx` without TypeScript (`tsconfig.json` is absent).

### 1.3 Detailed Rationale & Alternatives for Key Choices
- **React `19.3.1`:** Essential. Manages complex interconnected UI state (filters, sorting, pagination, bulk selection, inline editing, profile modal) declaratively via one-way data flow. Alternatives: Vue, Svelte, Angular.
- **Vite `6.4.6`:** Essential build tool for development HMR and production bundling (`dist/`). Alternatives: Webpack, Parcel, Rsbuild.
- **Vanilla CSS instead of Tailwind / MUI:** Replaceable styling choice. Gives complete control over custom design tokens (`--sage-600`, `--champagne-50`, `--charcoal-900`) with zero CSS framework runtime or learning overhead. Alternatives: Tailwind CSS, CSS Modules.
- **Custom Table & Pagination instead of TanStack Table / `react-window`:** Keeps bundle light (`92.10 kB` gzipped JS) and demonstrates clear understanding of how client-side filtering, sorting, and pagination work internally. Alternatives: `@tanstack/react-table` + `@tanstack/react-virtual`.
- **State-based Navigation (`page` state) instead of `react-router-dom`:** Simple and sufficient for an in-memory SPA workspace with 5 views + welcome screen (limitation: browser Back/Forward buttons don't change views).

---

## 2. Project Folder Structure & Entry Point (Part 5)

```text
Bose-Professional-Frontend-Assignment_1/
├── index.html                        # HTML entry point (<div id="root">, Google Font Inter, title)
├── package.json                      # Dependencies & scripts (dev, build, lint, test, preview)
├── vite.config.js                    # Vite config enabling @vitejs/plugin-react
├── .oxlintrc.json                    # Oxlint config (react & oxc plugins)
├── public/                           # Static favicon & SVG icons
├── tests/
│   └── candidateUtils.test.mjs       # 16 unit tests using node:test and node:assert/strict
└── src/
    ├── main.jsx                      # Mounts <StrictMode><App /></StrictMode> into #root
    ├── index.css                     # Global CSS custom properties, reset, :focus-visible
    ├── Welcome.jsx & Welcome.css     # Landing page ("Enter Workspace" button)
    ├── App.jsx & App.css             # Root state container, page router, data pipeline, styles
    ├── data/
    │   └── mockCandidates.js         # Mulberry32 PRNG generating 2,500 deterministic candidates
    ├── utils/
    │   └── candidateUtils.js         # Pure filter, DNF, sort, pagination, and formatting utilities
    └── components/
        ├── Sidebar.jsx               # Responsive sidebar navigation with live count badges
        ├── DashboardOverview.jsx     # KPI cards, stage/job charts, recent candidates
        ├── FilterBuilder.jsx         # Search bar, draft condition builder, active filter chips
        ├── FilterCondition.jsx       # Single filter row (Where/AND/OR, field, operator, value)
        ├── DataTableView.jsx         # Applied strip, sort toolbar, BulkActionBar, table, footer
        ├── BulkActionBar.jsx         # Selection counter, target job/stage selects, bulk buttons
        ├── CandidateTable.jsx        # <table> header, select-all checkbox, rows, empty state
        ├── CandidateRow.jsx          # Memoized table row rendering all 9 fields + action triggers
        ├── ExpandableList.jsx        # Reusable View More / View Less wrapper (limit=2, scroll >4)
        ├── StageEditor.jsx           # Inline <select> per job application
        ├── InlineSalaryEditor.jsx    # Click-to-edit salary input with validation, Save/Cancel
        ├── Pagination.jsx            # Footer count ("Showing X–Y of Z · N selected") & page controls
        ├── CandidateProfileModal.jsx # Full detail modal synced with candidates state
        ├── JobsPipelineView.jsx      # Job-wise breakdown cards with drill-down
        ├── InterviewScheduleView.jsx # In-memory interview booking form & schedule list
        └── ToastNotification.jsx     # Auto-dismissing status/error/info notification banner
```

### How the Application Starts
1. `index.html` loads `/src/main.jsx` as an ES module.
2. `src/main.jsx` calls `createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)`.
3. `App` initializes `page` to `"welcome"` and synchronously calls `generateMockCandidates()` inside `useState(() => generateMockCandidates())` (lazy initializer so it only runs once on mount) to populate `candidates` with 2,500 objects.
4. Clicking **"Enter Workspace"** in `Welcome.jsx` calls `setPage("dashboard")`, rendering the `app-shell` (`Sidebar` + `<main>`).

---

## 3. Component Hierarchy & State Management (Part 5)

### 3.1 Component Communication (State Lifting)
`App.jsx` acts as the single source of truth. Child components are mostly stateless/presentational or hold tiny local UI-only state (`expanded` in `ExpandableList`, `isEditing`/`draft` in `InlineSalaryEditor`, `targetJobId`/`targetStage` in `BulkActionBar`). All shared data flows down via props, and mutations flow up via callback props (`onUpdateSalary`, `onUpdateJobStage`, `onBulkChangeStage`, etc.).

### 3.2 Key State Variables in `App.jsx`

| State Variable | Stores | Initial Value | Updated By | Consumed By |
|---|---|---|---|---|
| `page` | Active view (`welcome`, `dashboard`, `filter`, `table`, `recruitment`, `schedule`) | `"welcome"` | `setPage`, `commitFilters(true)`, `drillDownWithCondition` | `App`, `Sidebar` |
| `candidates` | Master array of 2,500 candidate objects | `generateMockCandidates()` | `handleUpdateJobStage`, `handleUpdateSalary`, `handleToggleReviewed`, `handleBulkChangeStage`, `handleBulkMarkReviewed` | `DashboardOverview`, `FilterBuilder`, `DataTableView`, `CandidateProfileModal`, `JobsPipelineView`, `InterviewScheduleView` |
| `searchInput` | Draft global search text (not yet applied) | `""` | `setSearchInput`, `handleClearAppliedSearch`, `handleClearAllFilters` | `FilterBuilder` |
| `draftConditions` | Draft structured filter rules | `[]` | `handleAddCondition`, `handleUpdateCondition`, `handleRemoveCondition`, `handleSetAllCombinators` | `FilterBuilder`, `FilterCondition` |
| `appliedSearch` | Active search text driving table results | `""` | `commitFilters`, `handleClearAppliedSearch`, `handleClearAllFilters` | `filterCandidates()`, `FilterBuilder`, `DataTableView` |
| `appliedConditions` | Active validated filter rules driving table | `[]` | `commitFilters`, `handleRemoveAppliedCondition`, `handleClearAllFilters`, `drillDownWithCondition` | `filterCandidates()`, `getOrderedJobs()`, `FilterBuilder`, `DataTableView` |
| `sortConfig` | Active sort `{ field, direction }` | `{ field: "name", direction: "asc" }` | `handleSortChange`, `handleSortFieldSelect`, `handleToggleSortDirection` | `sortCandidates()`, `DataTableView`, `CandidateTable` |
| `currentPage` / `pageSize` | Active page number & rows per page | `1` / `25` | `setCurrentPage`, `handlePageSizeChange`, filter/sort resets | `paginateItems()`, `Pagination` |
| `selectedIds` | `Set<string>` of selected candidate IDs | `new Set()` | `handleToggleSelect`, `handleToggleSelectPage`, bulk & filter resets | `DataTableView`, `BulkActionBar`, `CandidateTable`, `CandidateRow`, `Pagination` |
| `profileCandidateId` | ID of candidate open in Profile Modal (or `null`) | `null` | `handleOpenProfile`, modal close, `handleScheduleFromProfile` | `profileCandidate` memo -> `CandidateProfileModal` |
| `toast` | Current notification `{ id, type, text }` | `null` | `showToast` (with `toastTimerRef` 3.4s timeout) | `ToastNotification` |

---

## 4. Architecture & Workflow Diagrams (Part 8)

### 4.1 Overall Application & Data Pipeline Architecture

```text
+-------------------------------------------------------------------+
|                         App.jsx (Root State)                      |
|  candidates (2,500) | appliedSearch | appliedConditions | sortConfig |
+---+-----------------------------+-----------------------------+---+
    |                             |                             |
    v (useMemo 1)                 |                             |
filterCandidates()                |                             |
    | -> filteredCandidates       |                             |
    v (useMemo 2)                 |                             |
sortCandidates()                  |                             |
    | -> sortedCandidates         |                             |
    v (useMemo 3)                 |                             |
paginateItems(currentPage, pageSize)                            |
    | -> pagination.items (25/50/100 rows)                      |
    +--------------+------------------------------+-------------+
                   |                              |
                   v                              v
           DataTableView.jsx              FilterBuilder.jsx
       +-----------+-----------+         (draft vs applied)
       |           |           |
       v           v           v
BulkActionBar  CandidateTable  Pagination
                   |
                   v
             CandidateRow (React.memo)
         +---------+---------+---------+
         |                   |         |
         v                   v         v
   ExpandableList      StageEditor  InlineSalaryEditor
```

### 4.2 Advanced Filtering Workflow (Draft -> Validation -> DNF Coupling)

```text
[User edits searchInput / draftConditions in FilterBuilder]
       |  (filteredCandidates does NOT change yet)
       v
[Clicks "Apply Filters" or "Search & View Data Table"]
       |
       v
validateFilterConditions(draftConditions)
   |-- errors.length > 0 --> setFilterError(errors[0]); abort commit
   |-- incompleteCount > 0 --> setValidationNotice(...); skip blank rules
   v
[Commit: setAppliedSearch, setAppliedConditions, currentPage=1, selectedIds=empty]
       |
       v
filterCandidates() -> splitConditionsIntoOrGroups() -> OR of AND-groups
       |
       v
matchesAndGroup(candidate, group):
   |-- Scalar rules (name, email, mobile, company, salary, date)
   |-- Job + Stage rules present? --> jobs.some(app => app.jobTitle matches AND stage matches)
```

### 4.3 Sorting, Inline Editing, Bulk Action & Profile Workflows

```text
SORTING:
Click Header / Dropdown -> handleSortChange(field) -> update sortConfig, currentPage=1
-> useMemo runs sortCandidates(filteredCandidates, sortConfig) -> missing values pushed last -> paginateItems()

INLINE EDITING:
Salary Click -> InlineSalaryEditor (isEditing=true) -> Validate (>0, <=1e8) -> onUpdateSalary(id, val)
Stage Select -> StageEditor onChange -> onUpdateJobStage(id, jobId, nextStage)
-> updates candidates[] -> useMemo recomputes filtered/sorted/paginated + profileCandidate

BULK ACTION:
Row Checkbox -> handleToggleSelect(id) -> updates selectedIds Set
Header Checkbox -> handleToggleSelectPage() -> toggles only pagination.items IDs
Click "Bulk Change Stage" -> handleBulkChangeStage(targetJobId, newStage)
-> updates only jobsAssociated entries matching targetJobId -> clears selectedIds -> Toast

CANDIDATE PROFILE:
Click Name Button / Eye Icon -> setProfileCandidateId(candidate.id)
-> profileCandidate = candidates.find(c => c.id === profileCandidateId)
-> CandidateProfileModal renders live synced data + StageEditor + InlineSalaryEditor
-> Escape / Backdrop / X / Back -> setProfileCandidateId(null)
```

---

## 5. How Every Major Feature Works Internally (Part 6)

### 5.1 Data Loading (`src/data/mockCandidates.js`)
`generateMockCandidates(2500)` runs a seeded Mulberry32 PRNG (`20261216`) so every reload produces the exact same 2,500 records. Each candidate gets 0–7 `jobsAssociated` objects (`{ jobId, jobTitle, currentStage }`) and 2–6 `education` objects. `App.jsx` stores this array in `useState(() => generateMockCandidates())`.

### 5.2 Advanced Filtering (`src/utils/candidateUtils.js`)
1. **Draft Isolation:** `FilterBuilder` binds to `searchInput` and `draftConditions`. `filterCandidates()` only reads `appliedSearch` and `appliedConditions`.
2. **DNF Precedence (`splitConditionsIntoOrGroups`):** Splits conditions whenever `cond.combinator === "OR"` (for `idx > 0`). Thus `A AND B OR C AND D` becomes `[[A, B], [C, D]]`. A candidate matches if *any* group matches (`orGroups.some(...)`).
3. **Critical Job + Stage Coupling (`matchesAndGroup`, lines 266–328):**
   Suppose `CAND-T1` has `UI/UX Designer (Technical Round)` and `Senior Software Engineer (Hired)`.
   If the rule is `Job is UI/UX Designer AND Current Stage is Hired`, `matchesAndGroup` collects `positiveJobs = ["UI/UX Designer"]` and `stageRules = ["Hired"]`, then runs:
   ```js
   positiveJobs.every((posJob) =>
     jobs.some(
       (app) =>
         app.jobTitle === posJob.value &&
         (stageRules.length === 0 || stagePredicate(app.currentStage))
     )
   );
   ```
   Because `UI/UX Designer` is at `Technical Round` (not `Hired`), `CAND-T1` returns `false`!
4. **Defensive Missing-Value Handling (`evaluateTextOperator`):** If `candidateText` is empty (`""`), even `is_not` and `not_contains` return `false` so candidates with missing mobile/company never sneak into negative filters.

### 5.3 Sorting (`sortCandidates`, lines 395–425)
Clones `[...candidates]` (never mutates `filteredCandidates`), multiplies comparison by `dir` (`1` or `-1`), pushes missing `appliedDate` (`""`) and non-finite `expectedSalary` (`null`) to the end (`return 1` / `return -1` before `dir`), and falls back to `a.numericId - b.numericId` for deterministic tie-breaking.

### 5.4 Inline Editing (`InlineSalaryEditor.jsx` & `StageEditor.jsx`)
- `InlineSalaryEditor` keeps local `isEditing`, `draft`, and `error`. On Save (`Enter` or Check button), it validates `Number.isFinite(parsed) && parsed > 0 && parsed <= 100000000`, rounds to integer, and calls `onSave(rounded)`.
- `StageEditor` wraps a controlled `<select>` with `e.stopPropagation()` on both `onClick` and `onChange`. In `App.jsx`, `handleUpdateJobStage(candidateId, jobId, nextStage)` maps `candidates`, updating only the matched candidate and only the matched `job.jobId`.

### 5.5 Bulk Actions (`BulkActionBar.jsx` & `App.jsx`)
- `selectedIds` is a `Set` of IDs (`CAND-xxxx`).
- `handleToggleSelectPage` toggles only IDs present on `pagination.items` (current page).
- `handleBulkChangeStage(targetJobId, newStage)` inspects each selected candidate: if they have `targetJobId` in `jobsAssociated`, it updates only that job's `currentStage`; if not, it leaves them untouched (`skippedCount`). *(Note: see Audit Report regarding moving count calculation outside the `setCandidates` updater).*

### 5.6 View More / View Less (`ExpandableList.jsx`)
Accepts `items`, `initialLimit = 2`, and `renderItem`. Uses local `expanded` state so each row and column cell expands independently. When `expanded && items.length > 4`, it applies `.expandable-scroll` (`max-height: 190px; overflow-y: auto`) to preserve table readability.

### 5.7 Candidate Profile (`CandidateProfileModal.jsx`)
`App.jsx` stores only `profileCandidateId` (not a copy of the candidate object) and looks up `profileCandidate` via `useMemo(() => candidates.find(c => c.id === profileCandidateId) ?? null, [candidates, profileCandidateId])`. Therefore, any stage or salary edit made inside the modal immediately updates the table and vice versa.

### 5.8 Performance Optimization
- **Pagination (`paginateItems`):** Limits rendered `<tr>` nodes to 10–100 (default 25) instead of 2,500.
- **`useMemo`:** Caches `filteredCandidates`, `sortedCandidates`, `pagination`, `profileCandidate`, and dashboard/pipeline aggregations so unrelated UI renders (like opening the mobile menu or typing in `searchInput`) don't re-filter or re-sort 2,500 records.
- **`useCallback` + `React.memo(CandidateRow)`:** Stabilizes row callbacks so toggling one checkbox or showing/hiding a toast does not re-render unaffected rows.
- **Limitation:** At 100,000+ records, synchronous `filterCandidates` (~90 ms) and `localeCompare` sorting (~470 ms) on the main thread would need an `Intl.Collator` instance, Web Workers, or server-side pagination/filtering.

---

## 6. Key Programming & React Concepts Used (Part 7)

| Concept | Definition | Where Used in HireLoom | Code Example / How It Works |
|---|---|---|---|
| **State Lifting** | Moving shared state to the closest common ancestor (`App.jsx`) | `candidates`, `appliedConditions`, `selectedIds` in `App.jsx` | Ensures `FilterBuilder`, `DataTableView`, `DashboardOverview`, and `CandidateProfileModal` share one source of truth. |
| **One-Way Data Flow** | Data passes down via props; events call parent callbacks | `App` -> `DataTableView` -> `CandidateTable` -> `CandidateRow` | `CandidateRow` calls `onUpdateSalary(candidate.id, nextSalary)` instead of mutating `candidate` directly. |
| **Controlled Components** | Form inputs whose value is driven by React state (`value` + `onChange`) | `FilterBuilder` search input, `FilterCondition` dropdowns, `InlineSalaryEditor`, `StageEditor` | `<select value={stage} onChange={...}>` keeps UI strictly synchronized with state. |
| **Event Bubbling & `stopPropagation()`** | Stopping DOM events from reaching parent elements | `ExpandableList.jsx`, `StageEditor.jsx`, `InlineSalaryEditor.jsx`, `CandidateRow.jsx` | Prevents clicking an inline control from triggering parent row/backdrop click handlers. |
| **`useMemo`** | Memoizes expensive derived values between renders | `App.jsx` (`filteredCandidates`, `sortedCandidates`, `pagination`), `DashboardOverview.jsx` | Re-runs `filterCandidates` only when `[candidates, appliedSearch, appliedConditions, appliedReviewFilter]` change. |
| **`useCallback` & `React.memo`** | Memoizes function references & skips child re-renders if props are shallow-equal | `App.jsx` (`handleToggleSelect`, etc.) + `CandidateRow.jsx` (`memo(...)`) | Prevents all 25 rows from re-rendering when a toast timer fires or a single checkbox changes. |
| **`useEffect` (with cleanup)** | Runs side effects and cleans up listeners/subscriptions | `CandidateProfileModal.jsx` (lines 32–41) | Attaches `window.addEventListener("keydown", onKeyDown)` for `Escape` and removes it on unmount. |
| **`useRef`** | Mutable container persisting across renders without triggering re-render | `App.jsx` line 93 (`toastTimerRef`) | Stores `setTimeout` ID so consecutive toasts cancel the previous timer cleanly. |
| **Immutability** | Creating new array/object copies instead of mutating existing state | `setCandidates(prev => prev.map(...))`, `[...candidates].sort(...)` | React relies on reference equality (`prev !== next`) to detect changes and trigger re-renders. |
| **ES6 `Set`** | Unique value collection with O(1) `.has()`, `.add()`, `.delete()` | `selectedIds` in `App.jsx` (line 84), `usedJobs` in `mockCandidates.js` | Makes checking `selectedIds.has(candidate.id)` O(1) per row instead of O(N) `Array.includes()`. |
| **Array Higher-Order Methods** | `.map()`, `.filter()`, `.reduce()`, `.sort()`, `.some()`, `.every()`, `.find()` | `candidateUtils.js`, `DashboardOverview.jsx`, `JobsPipelineView.jsx` | `.some()` checks if any job matches; `.every()` ensures all AND rules or all page items match; `.reduce()` builds stage counts. |
