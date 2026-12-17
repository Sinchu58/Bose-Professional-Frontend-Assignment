import { useState } from "react";
import { APPLICATION_STAGES, JOB_CATALOG } from "../data/mockCandidates.js";

export default function BulkActionBar({
  selectedCount,
  onBulkChangeStage,
  onBulkMarkReviewed,
  onClearSelection,
}) {
  const [targetJobId, setTargetJobId] = useState("");
  const [targetStage, setTargetStage] = useState("");

  function handleApplyStage() {
    const succeeded = onBulkChangeStage(targetJobId, targetStage);
    if (succeeded) {
      setTargetJobId("");
      setTargetStage("");
    }
  }

  return (
    <div
      className={`bulk-bar ${selectedCount > 0 ? "bulk-bar-active" : ""}`}
      aria-label="Bulk candidate actions"
    >
      <div className="bulk-summary">
        <span className="bulk-count tabular-nums">
          {selectedCount.toLocaleString("en-IN")}{" "}
          {selectedCount === 1 ? "candidate" : "candidates"} selected
        </span>
        {selectedCount > 0 && (
          <button
            type="button"
            className="btn-link"
            onClick={onClearSelection}
          >
            Clear Selection
          </button>
        )}
      </div>

      <div className="bulk-controls">
        <select
          className="control-input control-compact"
          value={targetJobId}
          onChange={(e) => setTargetJobId(e.target.value)}
          aria-label="Target job for bulk stage change"
        >
          <option value="">Target job...</option>
          {JOB_CATALOG.map((job) => (
            <option key={job.jobId} value={job.jobId}>
              {job.jobTitle}
            </option>
          ))}
        </select>

        <select
          className="control-input control-compact"
          value={targetStage}
          onChange={(e) => setTargetStage(e.target.value)}
          aria-label="New stage for bulk change"
        >
          <option value="">New stage...</option>
          {APPLICATION_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleApplyStage}
        >
          Bulk Change Stage
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onBulkMarkReviewed}
        >
          Mark as Reviewed
        </button>
      </div>
    </div>
  );
}
