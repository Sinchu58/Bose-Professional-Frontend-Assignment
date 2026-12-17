import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import CandidateRow from "./CandidateRow.jsx";

export default function CandidateTable({
  candidates,
  appliedConditions,
  selectedIds,
  sortConfig,
  onSortChange,
  onToggleSelect,
  onToggleSelectPage,
  onUpdateJobStage,
  onUpdateSalary,
  onOpenProfile,
  onResetFilters,
}) {
  const allPageSelected =
    candidates.length > 0 && candidates.every((c) => selectedIds.has(c.id));
  const somePageSelected =
    candidates.some((c) => selectedIds.has(c.id)) && !allPageSelected;

  function renderSortIndicator(field) {
    if (sortConfig.field !== field) {
      return <ArrowUpDown size={13} className="sort-icon-idle" aria-hidden="true" />;
    }
    return sortConfig.direction === "asc" ? (
      <ArrowUp size={13} className="sort-icon-active" aria-hidden="true" />
    ) : (
      <ArrowDown size={13} className="sort-icon-active" aria-hidden="true" />
    );
  }

  return (
    <div className="table-scroll">
      <table className="candidate-table">
        <thead>
          <tr>
            <th className="col-checkbox">
              <input
                type="checkbox"
                checked={allPageSelected}
                ref={(el) => {
                  if (el) el.indeterminate = somePageSelected;
                }}
                onChange={onToggleSelectPage}
                aria-label="Select all candidates on current page"
              />
            </th>
            <th>
              <button
                type="button"
                className="sort-header-btn"
                onClick={() => onSortChange("name")}
              >
                <span>Candidate</span>
                {renderSortIndicator("name")}
              </button>
            </th>
            <th>Current Company</th>
            <th>Jobs Associated &amp; Stage</th>
            <th>Education</th>
            <th>
              <button
                type="button"
                className="sort-header-btn"
                onClick={() => onSortChange("appliedDate")}
              >
                <span>Applied Date</span>
                {renderSortIndicator("appliedDate")}
              </button>
            </th>
            <th>
              <button
                type="button"
                className="sort-header-btn"
                onClick={() => onSortChange("expectedSalary")}
              >
                <span>Expected Salary</span>
                {renderSortIndicator("expectedSalary")}
              </button>
            </th>
            <th className="col-actions">Profile</th>
          </tr>
        </thead>

        <tbody>
          {candidates.map((candidate) => (
            <CandidateRow
              key={candidate.id}
              candidate={candidate}
              appliedConditions={appliedConditions}
              isSelected={selectedIds.has(candidate.id)}
              onToggleSelect={onToggleSelect}
              onUpdateJobStage={onUpdateJobStage}
              onUpdateSalary={onUpdateSalary}
              onOpenProfile={onOpenProfile}
            />
          ))}
        </tbody>
      </table>

      {candidates.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={24} />
          </div>
          <h3>No candidates found</h3>
          <p>
            No candidate records match your current search or applied filter criteria.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onResetFilters}
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
