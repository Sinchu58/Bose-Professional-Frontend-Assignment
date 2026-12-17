import { ArrowRight, Filter, Info, Plus, RotateCcw, Search, Table2, X } from "lucide-react";
import { FIELD_OPTIONS, formatConditionLabel } from "../utils/candidateUtils.js";
import FilterCondition from "./FilterCondition.jsx";

export default function FilterBuilder({
  searchInput,
  onSearchInputChange,
  draftConditions,
  appliedConditions,
  appliedSearch,
  appliedReviewFilter,
  totalCandidates,
  matchingCount,
  validationNotice,
  filterError,
  onAddCondition,
  onUpdateCondition,
  onSetAllCombinators,
  onRemoveCondition,
  onApplyFilters,
  onApplyAndViewTable,
  onEditAppliedToDraft,
  onRemoveAppliedCondition,
  onClearAppliedSearch,
  onClearReviewFilter,
  onClearAllFilters,
  onOpenDataTable,
}) {
  const hasAnyApplied =
    appliedSearch.trim() !== "" ||
    appliedConditions.length > 0 ||
    appliedReviewFilter !== "all";
  const hasAnyDraft =
    searchInput.trim() !== "" || draftConditions.length > 0;

  return (
    <div className="page-stack">
      <section className="panel filter-view-panel" aria-label="Filter View">
        <div className="section-heading">
          <div>
            <h2>Build Search &amp; Filter Conditions</h2>
            <p>
              Search globally across name, email, mobile, company, or job, and combine
              multiple structured rules with AND / OR logic before viewing results.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenDataTable}
          >
            <Table2 size={15} />
            Open Data Table ({matchingCount.toLocaleString("en-IN")})
          </button>
        </div>

        {/* Global Search Bar */}
        <div className="filter-top-row">
          <div className="quick-search-wrapper">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              className="quick-search-input"
              placeholder="Global search: candidate name, email, mobile number, current company, or job..."
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApplyFilters();
                }
              }}
              aria-label="Global candidate search"
            />
            {searchInput && (
              <button
                type="button"
                className="btn-clear-input"
                onClick={() => onSearchInputChange("")}
                aria-label="Clear search text"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="filter-primary-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onAddCondition("job")}
            >
              <Plus size={15} />
              Add Condition
            </button>

            {(hasAnyApplied || hasAnyDraft) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClearAllFilters}
              >
                <RotateCcw size={14} />
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Quick-Add Field Shortcuts */}
        <div className="quick-add-row">
          <span className="quick-add-label">Add condition for:</span>
          <div className="quick-add-pills">
            {FIELD_OPTIONS.map((field) => (
              <button
                key={field.value}
                type="button"
                className="quick-add-pill"
                onClick={() => onAddCondition(field.value)}
              >
                + {field.label}
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Condition Builder Rows */}
        {draftConditions.length > 0 ? (
          <div className="filter-conditions-box">
            {draftConditions.length > 1 && (
              <div className="combinator-toolbar">
                <span className="combinator-hint">
                  <Info size={14} />
                  <span>
                    <strong>Grouping rule:</strong> Conditions joined by <strong>AND</strong> evaluate
                    together (including matching Job Associated + Current Stage on the same job
                    application). <strong>OR</strong> starts an alternative match group.
                  </span>
                </span>
                <div className="combinator-quick-btns">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onSetAllCombinators("AND")}
                  >
                    Match All (AND)
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onSetAllCombinators("OR")}
                  >
                    Match Any (OR)
                  </button>
                </div>
              </div>
            )}

            {draftConditions.map((condition, index) => (
              <FilterCondition
                key={condition.id}
                condition={condition}
                index={index}
                onChange={onUpdateCondition}
                onRemove={onRemoveCondition}
                onSubmitEnter={onApplyFilters}
              />
            ))}
          </div>
        ) : (
          <div className="filter-empty-builder">
            No filter conditions added yet. Click <strong>Add Condition</strong> or select any field
            above to create structured AND / OR rules.
          </div>
        )}

        {filterError && (
          <p className="filter-error" role="alert">
            {filterError}
          </p>
        )}

        {validationNotice && (
          <p className="filter-warning" role="status">
            {validationNotice}
          </p>
        )}

        <div className="filter-submit-bar">
          <span className="filter-pending-note">
            Draft edits do not affect results until you apply them.
          </span>
          <div className="filter-submit-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onApplyFilters}
            >
              <Filter size={14} />
              Apply Filters
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onApplyAndViewTable}
            >
              <Search size={14} />
              Search &amp; View Data Table
            </button>
          </div>
        </div>
      </section>

      {/* Active / Applied Filters Summary Panel */}
      <section className="panel applied-panel" aria-label="Applied filter conditions">
        <div className="applied-panel-header">
          <div>
            <h3>Active Applied Filters</h3>
            <p className="tabular-nums">
              Currently matching <strong>{matchingCount.toLocaleString("en-IN")}</strong> of{" "}
              {totalCandidates.toLocaleString("en-IN")} candidates
            </p>
          </div>

          <div className="applied-panel-actions">
            {hasAnyApplied && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onEditAppliedToDraft}
              >
                Load Applied into Builder
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenDataTable}
            >
              View Results in Data Table
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {hasAnyApplied ? (
          <div className="applied-summary">
            {appliedSearch.trim() !== "" && (
              <span className="applied-chip">
                <span>Global Search: &ldquo;{appliedSearch.trim()}&rdquo;</span>
                <button
                  type="button"
                  className="chip-remove-btn"
                  onClick={onClearAppliedSearch}
                  aria-label="Remove global search filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {appliedReviewFilter !== "all" && (
              <span className="applied-chip">
                <span>
                  Review Status:{" "}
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

            <button
              type="button"
              className="btn-link"
              onClick={onClearAllFilters}
            >
              Clear All
            </button>
          </div>
        ) : (
          <p className="muted-text" style={{ fontSize: "13px" }}>
            No filters applied — all {totalCandidates.toLocaleString("en-IN")} candidate records are
            currently included.
          </p>
        )}
      </section>
    </div>
  );
}
