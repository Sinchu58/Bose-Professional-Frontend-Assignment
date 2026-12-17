import { useCallback, useMemo, useRef, useState } from "react";
import { Menu } from "lucide-react";
import "./App.css";
import Welcome from "./Welcome.jsx";
import CandidateProfileModal from "./components/CandidateProfileModal.jsx";
import DashboardOverview from "./components/DashboardOverview.jsx";
import DataTableView from "./components/DataTableView.jsx";
import FilterBuilder from "./components/FilterBuilder.jsx";
import InterviewScheduleView from "./components/InterviewScheduleView.jsx";
import JobsPipelineView from "./components/JobsPipelineView.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ToastNotification from "./components/ToastNotification.jsx";
import { JOB_CATALOG, generateMockCandidates } from "./data/mockCandidates.js";
import {
  createFilterCondition,
  filterCandidates,
  formatSalary,
  paginateItems,
  sortCandidates,
  todayISO,
  validateFilterConditions,
} from "./utils/candidateUtils.js";

const INITIAL_APPOINTMENT = () => ({
  candidateId: "",
  job: "",
  round: "Initial Screening",
  date: todayISO(),
  time: "10:00",
  interviewer: "",
  notes: "",
});

const PAGE_META = {
  dashboard: {
    eyebrow: "Recruitment Workspace",
    title: "Dashboard",
    description: "Pipeline overview, stage distribution, and recently applied candidates.",
  },
  filter: {
    eyebrow: "Candidates · Filter View",
    title: "Filter View",
    description: "Build structured AND / OR search conditions across all candidate records.",
  },
  table: {
    eyebrow: "Candidates · Data Table View",
    title: "Data Table View",
    description: "Browse, sort, review, edit inline, and run bulk actions on matched candidates.",
  },
  recruitment: {
    eyebrow: "Open Positions",
    title: "Recruitment Pipeline",
    description: "Track candidate volume across stages for every open job role.",
  },
  schedule: {
    eyebrow: "Interviews",
    title: "Interview Schedule",
    description: "Plan and manage candidate interview slots.",
  },
};

export default function App() {
  const [page, setPage] = useState("welcome");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [candidates, setCandidates] = useState(() => generateMockCandidates());

  // Filter View & Data Table View shared state
  const [searchInput, setSearchInput] = useState("");
  const [draftConditions, setDraftConditions] = useState([]);
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedConditions, setAppliedConditions] = useState([]);
  const [appliedReviewFilter, setAppliedReviewFilter] = useState("all");
  const [validationNotice, setValidationNotice] = useState("");
  const [filterError, setFilterError] = useState("");

  // Sorting, Pagination, Selection
  const [sortConfig, setSortConfig] = useState({
    field: "name",
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  const [profileCandidateId, setProfileCandidateId] = useState(null);

  const [appointments, setAppointments] = useState([]);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [draftAppointment, setDraftAppointment] = useState(INITIAL_APPOINTMENT);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((type, text) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Memoized filtering -> sorting -> pagination pipeline across entire dataset
  const filteredCandidates = useMemo(
    () =>
      filterCandidates(
        candidates,
        appliedSearch,
        appliedConditions,
        appliedReviewFilter
      ),
    [candidates, appliedSearch, appliedConditions, appliedReviewFilter]
  );

  const sortedCandidates = useMemo(
    () => sortCandidates(filteredCandidates, sortConfig),
    [filteredCandidates, sortConfig]
  );

  const pagination = useMemo(
    () => paginateItems(sortedCandidates, currentPage, pageSize),
    [sortedCandidates, currentPage, pageSize]
  );

  const profileCandidate = useMemo(
    () => candidates.find((c) => c.id === profileCandidateId) ?? null,
    [candidates, profileCandidateId]
  );

  const appliedFilterCount =
    appliedConditions.length +
    (appliedSearch.trim() ? 1 : 0) +
    (appliedReviewFilter !== "all" ? 1 : 0);

  // Filter View handlers
  function handleAddCondition(field = "job") {
    setValidationNotice("");
    setFilterError("");
    setDraftConditions((prev) => [...prev, createFilterCondition(field)]);
  }

  function handleUpdateCondition(id, patch) {
    setValidationNotice("");
    setFilterError("");
    setDraftConditions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function handleSetAllCombinators(combinator) {
    setDraftConditions((prev) =>
      prev.map((item, idx) => (idx === 0 ? item : { ...item, combinator }))
    );
  }

  function handleRemoveCondition(id) {
    setValidationNotice("");
    setFilterError("");
    setDraftConditions((prev) => prev.filter((item) => item.id !== id));
  }

  function commitFilters(navigateToTable = false) {
    const { validConditions, incompleteCount, errors } =
      validateFilterConditions(draftConditions);

    if (errors.length > 0) {
      setFilterError(errors[0]);
      return false;
    }

    setFilterError("");
    if (incompleteCount > 0) {
      setValidationNotice(
        `${incompleteCount} incomplete filter ${
          incompleteCount === 1 ? "condition was" : "conditions were"
        } skipped. Enter a value to include ${incompleteCount === 1 ? "it" : "them"}.`
      );
    } else {
      setValidationNotice("");
    }

    setAppliedSearch(searchInput);
    setAppliedConditions(validConditions.map((rule) => ({ ...rule })));
    setCurrentPage(1);
    setSelectedIds(new Set());

    if (navigateToTable) {
      setPage("table");
    } else {
      showToast("success", "Filters applied.");
    }
    return true;
  }

  function handleEditAppliedToDraft() {
    setSearchInput(appliedSearch);
    setDraftConditions(appliedConditions.map((rule) => ({ ...rule })));
    setValidationNotice("");
    setFilterError("");
    showToast("info", "Loaded active filters into the builder.");
  }

  function handleRemoveAppliedCondition(id) {
    setAppliedConditions((prev) => prev.filter((item) => item.id !== id));
    setDraftConditions((prev) => prev.filter((item) => item.id !== id));
    setCurrentPage(1);
    setSelectedIds(new Set());
  }

  function handleClearAppliedSearch() {
    setAppliedSearch("");
    setSearchInput("");
    setCurrentPage(1);
    setSelectedIds(new Set());
  }

  function handleClearReviewFilter() {
    setAppliedReviewFilter("all");
    setCurrentPage(1);
    setSelectedIds(new Set());
  }

  function handleClearAllFilters() {
    setSearchInput("");
    setDraftConditions([]);
    setAppliedSearch("");
    setAppliedConditions([]);
    setAppliedReviewFilter("all");
    setValidationNotice("");
    setFilterError("");
    setCurrentPage(1);
    setSelectedIds(new Set());
  }

  // Sorting & Pagination handlers
  function handleSortChange(field) {
    setSortConfig((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === "asc" ? "desc" : "asc" }
        : { field, direction: "asc" }
    );
    setCurrentPage(1);
  }

  function handleSortFieldSelect(field) {
    setSortConfig((prev) => ({ ...prev, field }));
    setCurrentPage(1);
  }

  function handleToggleSortDirection() {
    setSortConfig((prev) => ({
      ...prev,
      direction: prev.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  }

  function handlePageSizeChange(nextSize) {
    setPageSize(nextSize);
    setCurrentPage(1);
  }

  // Selection handlers
  const handleToggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleSelectPage = useCallback(() => {
    const pageIds = pagination.items.map((c) => c.id);
    if (pageIds.length === 0) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected = pageIds.every((id) => next.has(id));
      if (allSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, [pagination.items]);

  // Inline Editing handlers (single source of truth shared across Table & Profile Modal)
  const handleOpenProfile = useCallback((candidate) => {
    setProfileCandidateId(candidate.id);
  }, []);

  const handleUpdateJobStage = useCallback(
    (candidateId, jobId, nextStage) => {
      setCandidates((prev) =>
        prev.map((candidate) =>
          candidate.id !== candidateId
            ? candidate
            : {
                ...candidate,
                jobsAssociated: candidate.jobsAssociated.map((job) =>
                  job.jobId === jobId ? { ...job, currentStage: nextStage } : job
                ),
              }
        )
      );
      showToast("success", `Stage updated to ${nextStage}.`);
    },
    [showToast]
  );

  const handleUpdateSalary = useCallback(
    (candidateId, nextSalary) => {
      setCandidates((prev) =>
        prev.map((candidate) =>
          candidate.id === candidateId
            ? { ...candidate, expectedSalary: nextSalary }
            : candidate
        )
      );
      showToast("success", `Expected salary updated to ${formatSalary(nextSalary)}.`);
    },
    [showToast]
  );

  const handleToggleReviewed = useCallback(
    (candidateId) => {
      let nextStatus = false;
      setCandidates((prev) =>
        prev.map((candidate) => {
          if (candidate.id !== candidateId) return candidate;
          nextStatus = !candidate.reviewed;
          return { ...candidate, reviewed: nextStatus };
        })
      );
      showToast(
        "success",
        nextStatus ? "Candidate marked as reviewed." : "Candidate marked as unreviewed."
      );
    },
    [showToast]
  );

  // Bulk Actions (scoped strictly to targetJobId — never overwrites other jobs)
  function handleBulkChangeStage(targetJobId, newStage) {
    if (selectedIds.size === 0) {
      showToast("error", "Select at least one candidate before applying a bulk action.");
      return false;
    }

    if (!targetJobId || !newStage) {
      showToast("error", "Select both a target job and a new stage.");
      return false;
    }

    const jobMeta = JOB_CATALOG.find((j) => j.jobId === targetJobId);
    const jobLabel = jobMeta?.jobTitle ?? targetJobId;

    let updatedCount = 0;
    let skippedCount = 0;

    setCandidates((prev) =>
      prev.map((candidate) => {
        if (!selectedIds.has(candidate.id)) return candidate;

        const hasTargetJob = candidate.jobsAssociated.some(
          (job) => job.jobId === targetJobId
        );
        if (!hasTargetJob) {
          skippedCount += 1;
          return candidate;
        }

        updatedCount += 1;
        return {
          ...candidate,
          jobsAssociated: candidate.jobsAssociated.map((job) =>
            job.jobId === targetJobId ? { ...job, currentStage: newStage } : job
          ),
        };
      })
    );

    if (updatedCount === 0) {
      showToast(
        "error",
        `None of the selected candidates have an application for ${jobLabel}.`
      );
      return false;
    }

    setSelectedIds(new Set());
    if (skippedCount > 0) {
      showToast(
        "info",
        `Updated ${updatedCount} candidate(s) in ${jobLabel} to ${newStage}. Skipped ${skippedCount} without that job.`
      );
    } else {
      showToast(
        "success",
        `Updated ${updatedCount} candidate(s) in ${jobLabel} to ${newStage}.`
      );
    }
    return true;
  }

  function handleBulkMarkReviewed() {
    if (selectedIds.size === 0) {
      showToast("error", "Select at least one candidate to mark as reviewed.");
      return;
    }

    const count = selectedIds.size;
    setCandidates((prev) =>
      prev.map((candidate) =>
        selectedIds.has(candidate.id) ? { ...candidate, reviewed: true } : candidate
      )
    );
    setSelectedIds(new Set());
    showToast("success", `Marked ${count} candidate(s) as reviewed.`);
  }

  function drillDownWithCondition(field, value) {
    const rule = createFilterCondition(field, { operator: "is", value });
    setSearchInput("");
    setAppliedSearch("");
    setAppliedReviewFilter("all");
    setDraftConditions([rule]);
    setAppliedConditions([rule]);
    setValidationNotice("");
    setFilterError("");
    setCurrentPage(1);
    setSelectedIds(new Set());
    setPage("table");
  }

  function handleScheduleFromProfile(candidate) {
    setDraftAppointment({
      ...INITIAL_APPOINTMENT(),
      candidateId: candidate.id,
      job: candidate.jobsAssociated[0]?.jobTitle || "",
    });
    setProfileCandidateId(null);
    setShowAppointmentForm(true);
    setPage("schedule");
  }

  function handleCreateAppointment() {
    const newAppt = {
      ...draftAppointment,
      id: Date.now(),
    };
    setAppointments((prev) =>
      [...prev, newAppt].sort((a, b) =>
        `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
      )
    );
    setDraftAppointment(INITIAL_APPOINTMENT());
    setShowAppointmentForm(false);
    showToast("success", "Interview scheduled.");
  }

  function handleCancelAppointment(id) {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
    showToast("info", "Scheduled interview removed.");
  }

  if (page === "welcome") {
    return <Welcome onContinue={() => setPage("dashboard")} />;
  }

  const meta = PAGE_META[page] || PAGE_META.dashboard;

  return (
    <div className="app-shell">
      <Sidebar
        activePage={page}
        onNavigate={setPage}
        totalCandidates={candidates.length}
        filteredCount={sortedCandidates.length}
        appliedFilterCount={appliedFilterCount}
        scheduledCount={appointments.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="main-area">
        <header className="page-header">
          <div className="page-header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="eyebrow">{meta.eyebrow}</span>
              <h1>{meta.title}</h1>
              <p>{meta.description}</p>
            </div>
          </div>

          <div className="header-right-tools">
            {(page === "filter" || page === "table") && (
              <div className="view-switcher" role="tablist" aria-label="Candidate workspace views">
                <button
                  type="button"
                  role="tab"
                  aria-selected={page === "filter"}
                  className={`view-tab ${page === "filter" ? "is-active" : ""}`}
                  onClick={() => setPage("filter")}
                >
                  Filter View
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={page === "table"}
                  className={`view-tab ${page === "table" ? "is-active" : ""}`}
                  onClick={() => setPage("table")}
                >
                  Data Table View
                </button>
              </div>
            )}

            <div className="header-user">
              <div className="user-avatar">HR</div>
              <div>
                <strong>Hiring Lead</strong>
                <span>Talent Operations</span>
              </div>
            </div>
          </div>
        </header>

        {page === "dashboard" && (
          <DashboardOverview
            candidates={candidates}
            onDrillDownStage={(stage) => drillDownWithCondition("currentStage", stage)}
            onDrillDownJob={(jobTitle) => drillDownWithCondition("job", jobTitle)}
            onOpenFilterView={() => setPage("filter")}
            onOpenDataTable={() => setPage("table")}
            onOpenProfile={handleOpenProfile}
          />
        )}

        {page === "filter" && (
          <FilterBuilder
            searchInput={searchInput}
            onSearchInputChange={setSearchInput}
            draftConditions={draftConditions}
            appliedConditions={appliedConditions}
            appliedSearch={appliedSearch}
            appliedReviewFilter={appliedReviewFilter}
            totalCandidates={candidates.length}
            matchingCount={sortedCandidates.length}
            validationNotice={validationNotice}
            filterError={filterError}
            onAddCondition={handleAddCondition}
            onUpdateCondition={handleUpdateCondition}
            onSetAllCombinators={handleSetAllCombinators}
            onRemoveCondition={handleRemoveCondition}
            onApplyFilters={() => commitFilters(false)}
            onApplyAndViewTable={() => commitFilters(true)}
            onEditAppliedToDraft={handleEditAppliedToDraft}
            onRemoveAppliedCondition={handleRemoveAppliedCondition}
            onClearAppliedSearch={handleClearAppliedSearch}
            onClearReviewFilter={handleClearReviewFilter}
            onClearAllFilters={handleClearAllFilters}
            onOpenDataTable={() => setPage("table")}
          />
        )}

        {page === "table" && (
          <DataTableView
            candidates={sortedCandidates}
            totalDatasetCount={candidates.length}
            appliedSearch={appliedSearch}
            appliedConditions={appliedConditions}
            appliedReviewFilter={appliedReviewFilter}
            sortConfig={sortConfig}
            pageSize={pageSize}
            pagination={pagination}
            selectedIds={selectedIds}
            onSortChange={handleSortChange}
            onSortFieldSelect={handleSortFieldSelect}
            onToggleSortDirection={handleToggleSortDirection}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
            onToggleSelect={handleToggleSelect}
            onToggleSelectPage={handleToggleSelectPage}
            onClearSelection={() => setSelectedIds(new Set())}
            onBulkChangeStage={handleBulkChangeStage}
            onBulkMarkReviewed={handleBulkMarkReviewed}
            onUpdateJobStage={handleUpdateJobStage}
            onUpdateSalary={handleUpdateSalary}
            onOpenProfile={handleOpenProfile}
            onRemoveAppliedCondition={handleRemoveAppliedCondition}
            onClearAppliedSearch={handleClearAppliedSearch}
            onClearReviewFilter={handleClearReviewFilter}
            onClearAllFilters={handleClearAllFilters}
            onOpenFilterView={() => setPage("filter")}
          />
        )}

        {page === "recruitment" && (
          <JobsPipelineView
            candidates={candidates}
            onOpenJobInTable={(jobTitle) => drillDownWithCondition("job", jobTitle)}
          />
        )}

        {page === "schedule" && (
          <InterviewScheduleView
            candidates={candidates}
            appointments={appointments}
            draftAppointment={draftAppointment}
            showForm={showAppointmentForm}
            onToggleForm={setShowAppointmentForm}
            onChangeDraft={setDraftAppointment}
            onCreateAppointment={handleCreateAppointment}
            onCancelAppointment={handleCancelAppointment}
            onOpenProfile={handleOpenProfile}
          />
        )}
      </main>

      {profileCandidate && (
        <CandidateProfileModal
          candidate={profileCandidate}
          appliedConditions={appliedConditions}
          appointments={appointments}
          onClose={() => setProfileCandidateId(null)}
          onUpdateJobStage={handleUpdateJobStage}
          onUpdateSalary={handleUpdateSalary}
          onToggleReviewed={handleToggleReviewed}
          onScheduleInterview={handleScheduleFromProfile}
        />
      )}

      <ToastNotification toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
