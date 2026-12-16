import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Filter,
  Layers,
  Pencil,
  RotateCcw,
  Star,
  Users,
  X
} from "lucide-react";
import {
  STAGES,
  formatDateLabel,
  formatINR,
  getActiveFilterChips,
  getInitials,
  getOrderedJobs
} from "../data/mockCandidates";

const VIRTUAL_ROW_HEIGHT = 112;
const VIRTUAL_VIEWPORT_HEIGHT = 580;
const VIRTUAL_OVERSCAN = 4;

export default function CandidateTable({
  candidates,
  totalDatasetCount,
  filters,
  search,
  queryDurationMs,
  sortBy,
  secondarySortBy,
  sortDirection,
  onChangeSort,
  onChangeSecondarySort,
  onToggleSortDirection,
  pageNumber,
  pageSize,
  onChangePageNumber,
  onChangePageSize,
  renderMode,
  onChangeRenderMode,
  selectedIds,
  onToggleSelect,
  onToggleSelectPage,
  onSelectAllMatching,
  onClearSelection,
  onBulkUpdateStage,
  onBulkSetReviewed,
  onBulkShortlist,
  onUpdateJobStage,
  onUpdateSalary,
  onToggleReviewed,
  onToggleShortlist,
  onOpenProfile,
  onRemoveFilterKey,
  onClearSearch,
  onClearAllFilters,
  onOpenFilterBuilder
}) {
  const [bulkStage, setBulkStage] = useState("");
  const [bulkScope, setBulkScope] = useState("matching");
  const [expandedJobs, setExpandedJobs] = useState({});
  const [expandedEducation, setExpandedEducation] = useState({});
  const [editingSalaryId, setEditingSalaryId] = useState(null);
  const [salaryDraft, setSalaryDraft] = useState("");
  const [salaryError, setSalaryError] = useState("");
  const [virtualScrollTop, setVirtualScrollTop] = useState(0);

  const headerCheckboxRef = useRef(null);
  const virtualContainerRef = useRef(null);

  const totalMatches = candidates.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));
  const safePage = Math.min(pageNumber, totalPages);
  const pageStart = (safePage - 1) * pageSize;

  const paginatedRows = useMemo(
    () => candidates.slice(pageStart, pageStart + pageSize),
    [candidates, pageStart, pageSize]
  );

  // Virtualized window computation over the full sorted/filtered list.
  const virtualWindow = useMemo(() => {
    if (renderMode !== "virtual") {
      return { rows: paginatedRows, topPad: 0, bottomPad: 0, startIndex: pageStart, endIndex: pageStart + paginatedRows.length };
    }
    const startIdx = Math.max(
      0,
      Math.floor(virtualScrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN
    );
    const visibleCount = Math.ceil(VIRTUAL_VIEWPORT_HEIGHT / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN * 2;
    const endIdx = Math.min(totalMatches, startIdx + visibleCount);
    return {
      rows: candidates.slice(startIdx, endIdx),
      topPad: startIdx * VIRTUAL_ROW_HEIGHT,
      bottomPad: Math.max(0, (totalMatches - endIdx) * VIRTUAL_ROW_HEIGHT),
      startIndex: startIdx,
      endIndex: endIdx
    };
  }, [renderMode, paginatedRows, pageStart, virtualScrollTop, totalMatches, candidates]);

  const displayedRows = renderMode === "virtual" ? virtualWindow.rows : paginatedRows;

  // Reset virtual scroll position when filter/sort changes.
  useEffect(() => {
    if (virtualContainerRef.current) {
      virtualContainerRef.current.scrollTop = 0;
    }
    setVirtualScrollTop(0);
  }, [filters, search, sortBy, secondarySortBy, sortDirection, renderMode]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visibleRowsForCheck = renderMode === "virtual" ? candidates : paginatedRows;
  const selectedOnVisibleCount = visibleRowsForCheck.filter((c) => selectedSet.has(c.id)).length;
  const allVisibleSelected =
    visibleRowsForCheck.length > 0 && selectedOnVisibleCount === visibleRowsForCheck.length;
  const someVisibleSelected =
    selectedOnVisibleCount > 0 && selectedOnVisibleCount < visibleRowsForCheck.length;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const activeChips = getActiveFilterChips(filters);

  function toggleJobsExpanded(id) {
    setExpandedJobs((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleEducationExpanded(id) {
    setExpandedEducation((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function startSalaryEdit(candidate) {
    setEditingSalaryId(candidate.id);
    setSalaryDraft(String(candidate.expectedSalary));
    setSalaryError("");
  }

  function commitSalaryEdit(candidateId) {
    const numeric = Number(salaryDraft);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setSalaryError("Enter a valid positive salary");
      return;
    }
    onUpdateSalary(candidateId, Math.round(numeric));
    setEditingSalaryId(null);
    setSalaryDraft("");
    setSalaryError("");
  }

  function cancelSalaryEdit() {
    setEditingSalaryId(null);
    setSalaryDraft("");
    setSalaryError("");
  }

  function handleHeaderSort(columnKey) {
    if (sortBy === columnKey) {
      onToggleSortDirection();
    } else {
      onChangeSort(columnKey);
    }
  }

  function renderSortIndicator(columnKey) {
    if (sortBy !== columnKey) return <ArrowUpDown size={12} className="col-sort-idle" />;
    return sortDirection === "asc" ? (
      <ChevronUp size={13} className="col-sort-active" />
    ) : (
      <ChevronDown size={13} className="col-sort-active" />
    );
  }

  const showingFrom = totalMatches === 0 ? 0 : (renderMode === "virtual" ? virtualWindow.startIndex + 1 : pageStart + 1);
  const showingTo = totalMatches === 0 ? 0 : (renderMode === "virtual" ? virtualWindow.endIndex : Math.min(pageStart + pageSize, totalMatches));

  return (
    <section className="panel table-panel" aria-label="Candidate Data Table">
      {/* Header & Controls */}
      <div className="section-heading table-heading">
        <div>
          <div className="table-title-row">
            <h2>Candidate Pipeline Table</h2>
            <span className="perf-pill" title="Client-side memoized filter + sort latency">
              {totalMatches.toLocaleString("en-IN")} of {totalDatasetCount.toLocaleString("en-IN")} records · {queryDurationMs.toFixed(1)}ms
            </span>
          </div>
          <p>
            Click column headers to sort, edit stages &amp; salaries inline, or select rows for bulk ATS actions.
          </p>
        </div>

        <div className="table-controls-bar">
          <div className="mode-toggle" role="group" aria-label="Table rendering mode">
            <button
              type="button"
              className={`mode-btn ${renderMode === "paginated" ? "active" : ""}`}
              onClick={() => onChangeRenderMode("paginated")}
              title="Paginated table (10 / 25 / 50 rows)"
            >
              Paginated
            </button>
            <button
              type="button"
              className={`mode-btn ${renderMode === "virtual" ? "active" : ""}`}
              onClick={() => onChangeRenderMode("virtual")}
              title="Windowed Virtual Scroll across all matching rows"
            >
              <Layers size={13} />
              Virtual Scroll
            </button>
          </div>

          <div className="sort-control">
            <label>
              <span>Sort:</span>
              <select value={sortBy} onChange={(e) => onChangeSort(e.target.value)}>
                <option value="name">Name</option>
                <option value="appliedDate">Applied Date</option>
                <option value="expectedSalary">Expected Salary</option>
                <option value="stage">Primary Stage</option>
                <option value="company">Current Company</option>
              </select>
            </label>

            <label>
              <span>Then:</span>
              <select
                value={secondarySortBy}
                onChange={(e) => onChangeSecondarySort(e.target.value)}
              >
                <option value="none">None</option>
                <option value="appliedDate">Applied Date</option>
                <option value="expectedSalary">Expected Salary</option>
                <option value="name">Name</option>
                <option value="stage">Primary Stage</option>
              </select>
            </label>

            <button
              type="button"
              className="icon-btn"
              onClick={onToggleSortDirection}
              title={`Direction: ${sortDirection === "asc" ? "Ascending" : "Descending"}`}
              aria-label="Toggle sort direction"
            >
              <ArrowDownUp size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(activeChips.length > 0 || search.trim() !== "") && (
        <div className="active-filters">
          <span className="active-filters-label">
            <Filter size={13} />
            Active Filters:
          </span>

          {search.trim() !== "" && (
            <button
              type="button"
              className="filter-chip"
              onClick={onClearSearch}
              title="Clear search query"
            >
              <span>
                Search: <strong>“{search.trim()}”</strong>
              </span>
              <X size={12} />
            </button>
          )}

          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="filter-chip"
              onClick={() => onRemoveFilterKey(chip.key)}
              title={`Remove ${chip.label} filter`}
            >
              <span>
                {chip.label}: <strong>{chip.value}</strong>
              </span>
              <X size={12} />
            </button>
          ))}

          <button type="button" className="text-btn" onClick={onOpenFilterBuilder}>
            Edit Filters
          </button>
          <button type="button" className="text-btn danger-link" onClick={onClearAllFilters}>
            Reset All
          </button>
        </div>
      )}

      {/* Contextual Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk candidate actions">
          <div className="bulk-bar-info">
            <strong>{selectedIds.length.toLocaleString("en-IN")} selected</strong>
            {selectedIds.length < totalMatches && (
              <button
                type="button"
                className="text-btn"
                onClick={onSelectAllMatching}
              >
                Select all {totalMatches.toLocaleString("en-IN")} matching
              </button>
            )}
          </div>

          <div className="bulk-bar-actions">
            <select
              aria-label="Bulk target stage"
              value={bulkStage}
              onChange={(e) => setBulkStage(e.target.value)}
            >
              <option value="">Choose Stage…</option>
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>

            <select
              aria-label="Bulk stage scope"
              value={bulkScope}
              onChange={(e) => setBulkScope(e.target.value)}
              title="Which job association to update"
            >
              <option value="matching">
                {filters.job ? `${filters.job} only` : "Primary Job"}
              </option>
              <option value="all">All Jobs</option>
            </select>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                onBulkUpdateStage(bulkStage, bulkScope);
                if (bulkStage) setBulkStage("");
              }}
            >
              Apply Stage
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onBulkSetReviewed(true)}
            >
              Mark Reviewed
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onBulkSetReviewed(false)}
            >
              Mark Unreviewed
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onBulkShortlist}
            >
              <Star size={13} />
              Shortlist
            </button>

            <button
              type="button"
              className="text-btn"
              onClick={onClearSelection}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Empty Results Edge Case */}
      {totalMatches === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Users size={28} />
          </div>
          <h3>No Candidates Found</h3>
          <p>
            No candidate records matched your current search or filter combination.
            Try loosening one or more filter criteria.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn btn-outline" onClick={onOpenFilterBuilder}>
              <Filter size={14} />
              Adjust Filters
            </button>
            <button type="button" className="btn btn-primary" onClick={onClearAllFilters}>
              <RotateCcw size={14} />
              Reset All Filters &amp; Search
            </button>
          </div>
        </div>
      ) : (
        <div
          ref={virtualContainerRef}
          className={`table-wrap ${renderMode === "virtual" ? "table-wrap-virtual" : ""}`}
          style={renderMode === "virtual" ? { maxHeight: `${VIRTUAL_VIEWPORT_HEIGHT}px`, overflowY: "auto" } : undefined}
          onScroll={
            renderMode === "virtual"
              ? (e) => setVirtualScrollTop(e.currentTarget.scrollTop)
              : undefined
          }
        >
          <table className="candidate-table">
            <thead>
              <tr>
                <th className="col-check">
                  <input
                    ref={headerCheckboxRef}
                    type="checkbox"
                    aria-label="Select visible candidates"
                    checked={allVisibleSelected}
                    onChange={() => onToggleSelectPage(visibleRowsForCheck.map((c) => c.id))}
                  />
                </th>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => handleHeaderSort("name")}
                  >
                    <span>Candidate</span>
                    {renderSortIndicator("name")}
                  </button>
                </th>
                <th>Jobs Associated &amp; Stage</th>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => handleHeaderSort("company")}
                  >
                    <span>Current Company</span>
                    {renderSortIndicator("company")}
                  </button>
                </th>
                <th>Education</th>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => handleHeaderSort("appliedDate")}
                  >
                    <span>Applied Date</span>
                    {renderSortIndicator("appliedDate")}
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => handleHeaderSort("expectedSalary")}
                  >
                    <span>Expected Salary</span>
                    {renderSortIndicator("expectedSalary")}
                  </button>
                </th>
                <th>Status &amp; Profile</th>
              </tr>
            </thead>

            <tbody>
              {renderMode === "virtual" && virtualWindow.topPad > 0 && (
                <tr aria-hidden="true" className="virtual-spacer">
                  <td colSpan={8} style={{ height: `${virtualWindow.topPad}px`, padding: 0, border: 0 }} />
                </tr>
              )}

              {displayedRows.map((candidate) => {
                const orderedJobs = getOrderedJobs(candidate.jobsAssociated, filters);
                const isJobsExpanded = Boolean(expandedJobs[candidate.id]);
                const visibleJobs = isJobsExpanded ? orderedJobs : orderedJobs.slice(0, 1);

                const isEduExpanded = Boolean(expandedEducation[candidate.id]);
                const visibleEdu = isEduExpanded
                  ? candidate.education
                  : candidate.education.slice(0, 1);

                const isSelected = selectedSet.has(candidate.id);
                const isEditingSalary = editingSalaryId === candidate.id;

                return (
                  <tr
                    key={candidate.id}
                    className={isSelected ? "row-selected" : ""}
                  >
                    <td className="col-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${candidate.name}`}
                        checked={isSelected}
                        onChange={() => onToggleSelect(candidate.id)}
                      />
                    </td>

                    <td>
                      <div className="candidate-cell">
                        <button
                          type="button"
                          className="candidate-link"
                          onClick={() => onOpenProfile(candidate.id)}
                          title="Open full candidate profile"
                        >
                          <span className="row-avatar">{getInitials(candidate.name)}</span>
                          <div>
                            <strong>{candidate.name}</strong>
                            <span>{candidate.email}</span>
                            <span>{candidate.mobile}</span>
                          </div>
                        </button>
                        <button
                          type="button"
                          className={`star-btn ${candidate.shortlisted ? "active" : ""}`}
                          onClick={() => onToggleShortlist(candidate.id)}
                          title={candidate.shortlisted ? "Remove from Shortlist" : "Add to Shortlist & Compare"}
                          aria-label={`Shortlist ${candidate.name}`}
                        >
                          <Star size={14} fill={candidate.shortlisted ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </td>

                    <td>
                      <div className="multi-list">
                        {visibleJobs.map((job) => (
                          <div className="job-entry" key={job.id}>
                            <strong>{job.title}</strong>
                            <select
                              aria-label={`Stage for ${candidate.name} - ${job.title}`}
                              value={job.stage}
                              className={`stage-select stage-${job.stage.toLowerCase().replace(/\s+/g, "-")}`}
                              onChange={(e) =>
                                onUpdateJobStage(candidate.id, job.id, e.target.value)
                              }
                            >
                              {STAGES.map((stage) => (
                                <option key={stage} value={stage}>
                                  {stage}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                        {orderedJobs.length > 1 && (
                          <button
                            type="button"
                            className="text-btn view-toggle-btn"
                            onClick={() => toggleJobsExpanded(candidate.id)}
                          >
                            {isJobsExpanded
                              ? "View Less"
                              : `View More (+${orderedJobs.length - 1})`}
                          </button>
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="company-cell">
                        <strong>{candidate.currentCompany}</strong>
                        <span>
                          {candidate.location} · {candidate.experienceYears} yrs
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="multi-list">
                        {visibleEdu.map((edu, idx) => (
                          <div className="education-entry" key={`${candidate.id}-edu-${idx}`}>
                            <strong>{edu.degree}</strong>
                            <span>
                              {edu.college} {edu.year ? `(${edu.year})` : ""}
                            </span>
                          </div>
                        ))}
                        {candidate.education.length > 1 && (
                          <button
                            type="button"
                            className="text-btn view-toggle-btn"
                            onClick={() => toggleEducationExpanded(candidate.id)}
                          >
                            {isEduExpanded
                              ? "View Less"
                              : `View More (+${candidate.education.length - 1})`}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="nowrap-cell">
                      <span className="date-text">{formatDateLabel(candidate.appliedDate)}</span>
                    </td>

                    <td>
                      {isEditingSalary ? (
                        <div className="salary-inline-editor">
                          <div className="salary-input-row">
                            <input
                              type="number"
                              min="1"
                              step="10000"
                              autoFocus
                              className="salary-edit"
                              value={salaryDraft}
                              onChange={(e) => {
                                setSalaryDraft(e.target.value);
                                setSalaryError("");
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitSalaryEdit(candidate.id);
                                if (e.key === "Escape") cancelSalaryEdit();
                              }}
                            />
                            <button
                              type="button"
                              className="mini-icon-btn save"
                              onClick={() => commitSalaryEdit(candidate.id)}
                              title="Save salary"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              className="mini-icon-btn cancel"
                              onClick={cancelSalaryEdit}
                              title="Cancel"
                            >
                              <X size={13} />
                            </button>
                          </div>
                          {salaryError && <span className="inline-err">{salaryError}</span>}
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="salary-display-btn"
                          onClick={() => startSalaryEdit(candidate)}
                          title="Click to edit expected salary inline"
                        >
                          <span>{formatINR(candidate.expectedSalary)}</span>
                          <Pencil size={12} />
                        </button>
                      )}
                    </td>

                    <td>
                      <div className="row-actions-cell">
                        <button
                          type="button"
                          className={`review-toggle ${candidate.reviewed ? "done" : ""}`}
                          onClick={() => onToggleReviewed(candidate.id)}
                        >
                          {candidate.reviewed ? "Reviewed ✓" : "Mark Reviewed"}
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onOpenProfile(candidate.id)}
                          title="View full candidate profile"
                          aria-label={`View profile of ${candidate.name}`}
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {renderMode === "virtual" && virtualWindow.bottomPad > 0 && (
                <tr aria-hidden="true" className="virtual-spacer">
                  <td colSpan={8} style={{ height: `${virtualWindow.bottomPad}px`, padding: 0, border: 0 }} />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer: Item Count + Pagination */}
      <div className="table-footer">
        <div className="footer-summary">
          <span>
            Showing{" "}
            <strong>
              {showingFrom.toLocaleString("en-IN")}–{showingTo.toLocaleString("en-IN")}
            </strong>{" "}
            of <strong>{totalMatches.toLocaleString("en-IN")}</strong> candidates
            {totalMatches !== totalDatasetCount && (
              <> (filtered from {totalDatasetCount.toLocaleString("en-IN")})</>
            )}
          </span>
          {selectedIds.length > 0 && (
            <span className="footer-selected-pill">
              · {selectedIds.length.toLocaleString("en-IN")} selected
            </span>
          )}
        </div>

        {renderMode === "paginated" ? (
          <div className="pagination">
            <label>
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => onChangePageSize(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>

            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => onChangePageNumber(1)}
              title="First page"
              aria-label="First page"
            >
              <ChevronsLeft size={14} />
            </button>
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => onChangePageNumber(safePage - 1)}
              title="Previous page"
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>

            <span className="page-indicator">
              Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onChangePageNumber(safePage + 1)}
              title="Next page"
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onChangePageNumber(totalPages)}
              title="Last page"
              aria-label="Last page"
            >
              <ChevronsRight size={14} />
            </button>
          </div>
        ) : (
          <div className="virtual-footer-note">
            Windowed Virtual Scroll active — rendering {displayedRows.length} DOM rows of{" "}
            {totalMatches.toLocaleString("en-IN")}
          </div>
        )}
      </div>
    </section>
  );
}
