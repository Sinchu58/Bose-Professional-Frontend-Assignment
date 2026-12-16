import {
  AlertCircle,
  Check,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
  X
} from "lucide-react";
import {
  COMPANIES,
  EMPTY_FILTERS,
  JOBS,
  STAGES,
  getActiveFilterChips
} from "../data/mockCandidates";

const QUICK_PRESETS = [
  {
    label: "Frontend · Technical Round",
    values: { ...EMPTY_FILTERS, job: "Frontend Developer", stage: "Technical Round" }
  },
  {
    label: "Awaiting Review · ₹12L+",
    values: { ...EMPTY_FILTERS, reviewStatus: "pending", minSalary: "1200000" }
  },
  {
    label: "Shortlisted · All Roles",
    values: { ...EMPTY_FILTERS, stage: "Shortlisted" }
  },
  {
    label: "Infosys Candidates",
    values: { ...EMPTY_FILTERS, company: "Infosys" }
  }
];

export default function FilterBuilder({
  draftFilters,
  onChangeDraft,
  onRemoveDraftKey,
  onApplyPreset,
  onApplyFilters,
  onClearAll,
  previewCount,
  totalCount,
  filterError
}) {
  const chips = getActiveFilterChips(draftFilters);
  const matchRatio = totalCount > 0 ? Math.round((previewCount / totalCount) * 100) : 0;

  return (
    <section className="panel filter-panel" aria-label="Advanced Candidate Filter Builder">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MULTI-CONDITION FILTER BUILDER</span>
          <h2>Find Candidates with Live Cohort Preview</h2>
          <p>
            Combine job role, job-specific stage, company, salary, and review status
            using AND logic. Preview matches in real time before updating the table.
          </p>
        </div>

        <div className="filter-count" title="Total candidates matching drafted criteria">
          {previewCount.toLocaleString("en-IN")} / {totalCount.toLocaleString("en-IN")} match
        </div>
      </div>

      {/* Quick recruiter presets for rapid discovery */}
      <div className="preset-row">
        <span className="preset-label">
          <Sparkles size={13} />
          Quick Presets:
        </span>
        <div className="preset-chips">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="preset-chip"
              onClick={() => onApplyPreset(preset.values)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApplyFilters();
        }}
      >
        <div className="filter-grid">
          <label className="field">
            <span>Job Role</span>
            <select
              value={draftFilters.job}
              onChange={(e) => onChangeDraft("job", e.target.value)}
            >
              <option value="">All Job Roles</option>
              {JOBS.map((job) => (
                <option key={job} value={job}>
                  {job}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Current Stage in Job</span>
            <select
              value={draftFilters.stage}
              onChange={(e) => onChangeDraft("stage", e.target.value)}
            >
              <option value="">All Pipeline Stages</option>
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Current Company</span>
            <select
              value={draftFilters.company}
              onChange={(e) => onChangeDraft("company", e.target.value)}
            >
              <option value="">All Companies</option>
              {COMPANIES.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Review Status</span>
            <select
              value={draftFilters.reviewStatus}
              onChange={(e) => onChangeDraft("reviewStatus", e.target.value)}
            >
              <option value="">All Review States</option>
              <option value="pending">Awaiting Review</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </label>

          <label className="field">
            <span>Min Expected Salary (₹)</span>
            <input
              type="number"
              min="0"
              step="50000"
              placeholder="e.g. 500000"
              value={draftFilters.minSalary}
              onChange={(e) => onChangeDraft("minSalary", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Max Expected Salary (₹)</span>
            <input
              type="number"
              min="0"
              step="50000"
              placeholder="e.g. 1500000"
              value={draftFilters.maxSalary}
              onChange={(e) => onChangeDraft("maxSalary", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Applied Date From</span>
            <input
              type="date"
              value={draftFilters.dateFrom}
              onChange={(e) => onChangeDraft("dateFrom", e.target.value)}
            />
          </label>

          <label className="field">
            <span>Applied Date To</span>
            <input
              type="date"
              value={draftFilters.dateTo}
              onChange={(e) => onChangeDraft("dateTo", e.target.value)}
            />
          </label>
        </div>

        {draftFilters.job && draftFilters.stage && (
          <div className="logic-hint">
            <Filter size={14} />
            <span>
              Exact association matching active: candidates must be in{" "}
              <strong>{draftFilters.stage}</strong> specifically for{" "}
              <strong>{draftFilters.job}</strong>.
            </span>
          </div>
        )}

        {chips.length > 0 && (
          <div className="draft-chips" aria-label="Selected filter conditions">
            <span className="draft-chips-label">Selected conditions ({chips.length}):</span>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="filter-chip"
                onClick={() => onRemoveDraftKey(chip.key)}
                title={`Remove ${chip.label} filter`}
              >
                <span>
                  {chip.label}: <strong>{chip.value}</strong>
                </span>
                <X size={13} />
              </button>
            ))}
          </div>
        )}

        {filterError && (
          <p className="error-text" role="alert">
            <AlertCircle size={15} />
            <span>{filterError}</span>
          </p>
        )}

        {/* Live Result Preview Card */}
        <div className="filter-preview">
          <div className="filter-preview-main">
            <span className="filter-preview-label">LIVE COHORT PREVIEW</span>
            <div className="filter-preview-number-row">
              <strong>{previewCount.toLocaleString("en-IN")}</strong>
              <span>
                matching {previewCount === 1 ? "candidate" : "candidates"} ({matchRatio}% of{" "}
                {totalCount.toLocaleString("en-IN")})
              </span>
            </div>
            <div className="filter-preview-track" aria-hidden="true">
              <i style={{ width: `${Math.max(matchRatio, previewCount > 0 ? 2 : 0)}%` }} />
            </div>
          </div>

          <div className="filter-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClearAll}
            >
              <RotateCcw size={14} />
              Clear All
            </button>
            <button type="submit" className="btn btn-primary">
              <Search size={14} />
              Done · Apply Filters ({previewCount.toLocaleString("en-IN")})
              <Check size={14} />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
