import { memo } from "react";
import { Eye } from "lucide-react";
import { formatDate, getOrderedJobs } from "../utils/candidateUtils.js";
import ExpandableList from "./ExpandableList.jsx";
import InlineSalaryEditor from "./InlineSalaryEditor.jsx";
import StageEditor from "./StageEditor.jsx";

const CandidateRow = memo(function CandidateRow({
  candidate,
  appliedConditions,
  isSelected,
  onToggleSelect,
  onUpdateJobStage,
  onUpdateSalary,
  onOpenProfile,
}) {
  const orderedJobs = getOrderedJobs(candidate.jobsAssociated, appliedConditions);

  return (
    <tr className={isSelected ? "row-selected" : undefined}>
      <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(candidate.id)}
          aria-label={`Select ${candidate.name}`}
        />
      </td>

      <td className="col-candidate">
        <button
          type="button"
          className="candidate-profile-trigger"
          onClick={() => onOpenProfile(candidate)}
          aria-label={`View profile for ${candidate.name}`}
        >
          <span className="candidate-name-row">
            <span className="candidate-name" title={candidate.name}>
              {candidate.name}
            </span>
            {candidate.reviewed && (
              <span className="reviewed-badge">Reviewed</span>
            )}
          </span>
          <span className="candidate-sub" title={candidate.email}>
            {candidate.email || "—"}
          </span>
          <span className="candidate-sub tabular-nums">
            {candidate.mobileNumber || "Not provided"}
          </span>
        </button>
      </td>

      <td className="col-company">
        {candidate.currentCompany ? (
          <span>{candidate.currentCompany}</span>
        ) : (
          <span className="muted-text">—</span>
        )}
      </td>

      <td className="col-jobs">
        <ExpandableList
          items={orderedJobs}
          initialLimit={2}
          emptyFallback={<span className="muted-text">No associated jobs</span>}
          renderItem={(job) => (
            <div className="job-row-item" key={job.jobId}>
              <span className="job-title-text" title={job.jobTitle}>
                {job.jobTitle}
              </span>
              <StageEditor
                stage={job.currentStage}
                label={`Stage for ${candidate.name} — ${job.jobTitle}`}
                onChange={(nextStage) =>
                  onUpdateJobStage(candidate.id, job.jobId, nextStage)
                }
              />
            </div>
          )}
        />
      </td>

      <td className="col-education">
        <ExpandableList
          items={candidate.education}
          initialLimit={2}
          emptyFallback={<span className="muted-text">—</span>}
          renderItem={(edu, idx) => (
            <div className="education-row-item" key={`${candidate.id}-edu-${idx}`}>
              <span className="edu-qualification">{edu.qualification}</span>
              <span className="edu-institution">
                {edu.institution}
                {edu.graduationYear ? ` (${edu.graduationYear})` : ""}
              </span>
            </div>
          )}
        />
      </td>

      <td className="col-date tabular-nums">{formatDate(candidate.appliedDate)}</td>

      <td className="col-salary">
        <InlineSalaryEditor
          value={candidate.expectedSalary}
          candidateName={candidate.name}
          onSave={(nextSalary) => onUpdateSalary(candidate.id, nextSalary)}
        />
      </td>

      <td className="col-actions">
        <button
          type="button"
          className="btn-icon-view"
          onClick={() => onOpenProfile(candidate)}
          aria-label={`Open full profile for ${candidate.name}`}
          title="View Candidate Profile"
        >
          <Eye size={15} />
        </button>
      </td>
    </tr>
  );
});

export default CandidateRow;
