import { ArrowDown, ArrowUp, Filter, SlidersHorizontal, X } from "lucide-react";
import { formatConditionLabel } from "../utils/candidateUtils.js";
import BulkActionBar from "./BulkActionBar.jsx";
import CandidateTable from "./CandidateTable.jsx";
import Pagination from "./Pagination.jsx";

export default function DataTableView({
  candidates,
  totalDatasetCount,
  appliedSearch,
  appliedConditions,
  appliedReviewFilter,
  sortConfig,
  pageSize,
  pagination,
  selectedIds,
  onSortChange,
  onSortFieldSelect,
  onToggleSortDirection,
  onPageChange,
  onPageSizeChange,
  onToggleSelect,
  onToggleSelectPage,
  onClearSelection,
  onBulkChangeStage,
  onBulkMarkReviewed,
  onUpdateJobStage,
  onUpdateSalary,
  onOpenProfile,
  onRemoveAppliedCondition,
  onClearAppliedSearch,
  onClearReviewFilter,
  onClearAllFilters,
  onOpenFilterView,
}) {
  const hasAnyApplied =
    appliedSearch.trim() !== "" ||
    appliedConditions.length > 0 ||
    appliedReviewFilter !== "all";

  return (
    <div className="page-stack">
      {/* Applied Filters Bar (preserves Filter View rules and allows quick editing) */}
      <section className="panel table-filter-strip" aria-label="Applied filter summary">
        <div className="table-filter-strip-top">
          <div className="table-filter-meta">
            <SlidersHorizontal size={15} className="muted-icon" />
            <span className="tabular-nums">
              Showing <strong>{candidates.length.toLocaleString("en-IN")}</strong> matching{" "}
              {candidates.length === 1 ? "candidate" : "candidates"} out of{" "}
              {totalDatasetCount.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="table-filter-actions">
            {hasAnyApplied && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onClearAllFilters}
              >
                Clear All Filters
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenFilterView}
            >
              <Filter size={13} />
              {hasAnyApplied ? "Edit Filters in Filter View" : "Open Filter View"}
            </button>
          </div>
        </div>

        {hasAnyApplied && (
          <div className="applied-summary" style={{ paddingTop: "10px" }}>
            <span className="applied-label">Active criteria:</span>

            {appliedSearch.trim() !== "" && (
              <span className="applied-chip">
                <span>Search: &ldquo;{appliedSearch.trim()}&rdquo;</span>
                <button
                  type="button"
                  className="chip-remove-btn"
                  onClick={onClearAppliedSearch}
                  aria-label="Remove search filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {appliedReviewFilter !== "all" && (
              <span className="applied-chip">
                <span>
                  Status:{" "}
                  {appliedReviewFilter === "reviewed" ? "Reviewed" : "Pending Review"}
                </span>
                <button
                  type="button"
                  className="chip-remove-btn"
                  onClick={onClearReviewFilter}
                  aria-label="Remove review status filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {appliedConditions.map((cond, idx) => (
              <span className="applied-chip" key={cond.id}>
                {idx > 0 && (
                  <strong className="chip-combinator">{cond.combinator}</strong>
                )}
                <span>{formatConditionLabel(cond)}</span>
                <button
                  type="button"
                  className="chip-remove-btn"
                  onClick={() => onRemoveAppliedCondition(cond.id)}
                  aria-label={`Remove ${formatConditionLabel(cond)} filter`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Candidate Data Table Card */}
      <section className="panel table-section" aria-label="Candidate Data Table View">
        <div className="table-toolbar">
          <div className="table-toolbar-title">
            <h2>Candidate Directory</h2>
            <span className="tabular-nums">
              {candidates.length.toLocaleString("en-IN")} total matched
            </span>
          </div>

          <div className="table-sort-controls">
            <label className="sort-label">
              <span>Sort by</span>
              <select
                className="control-input control-compact"
                value={sortConfig.field}
                onChange={(e) => onSortFieldSelect(e.target.value)}
                aria-label="Sort field"
              >
                <option value="name">Candidate Name</option>
                <option value="appliedDate">Applied Date</option>
                <option value="expectedSalary">Expected Salary</option>
              </select>
            </label>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onToggleSortDirection}
              aria-label={`Sort direction: ${
                sortConfig.direction === "asc" ? "Ascending" : "Descending"
              }`}
            >
              {sortConfig.direction === "asc" ? (
                <>
                  <ArrowUp size={13} /> Ascending
                </>
              ) : (
                <>
                  <ArrowDown size={13} /> Descending
                </>
              )}
            </button>
          </div>
        </div>

        <BulkActionBar
          selectedCount={selectedIds.size}
          onBulkChangeStage={onBulkChangeStage}
          onBulkMarkReviewed={onBulkMarkReviewed}
          onClearSelection={onClearSelection}
        />

        <CandidateTable
          candidates={pagination.items}
          appliedConditions={appliedConditions}
          selectedIds={selectedIds}
          sortConfig={sortConfig}
          onSortChange={onSortChange}
          onToggleSelect={onToggleSelect}
          onToggleSelectPage={onToggleSelectPage}
          onUpdateJobStage={onUpdateJobStage}
          onUpdateSalary={onUpdateSalary}
          onOpenProfile={onOpenProfile}
          onResetFilters={onClearAllFilters}
        />

        <Pagination
          currentPage={pagination.safePage}
          totalPages={pagination.totalPages}
          pageSize={pageSize}
          totalMatching={candidates.length}
          startItem={pagination.startItem}
          endItem={pagination.endItem}
          selectedCount={selectedIds.size}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </section>
    </div>
  );
}
