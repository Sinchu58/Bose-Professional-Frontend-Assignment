import { CalendarDays, Eye, Star, Trash2, Users } from "lucide-react";
import { formatDateLabel, formatINR, getInitials } from "../data/mockCandidates";

export default function ShortlistCompareView({
  shortlistedCandidates,
  onRemoveShortlist,
  onClearAllShortlist,
  onOpenProfile,
  onScheduleInterview,
  onGoToCandidates
}) {
  if (shortlistedCandidates.length === 0) {
    return (
      <section className="panel">
        <div className="empty-state">
          <div className="empty-icon">
            <Star size={26} />
          </div>
          <h3>No Shortlisted Candidates Yet</h3>
          <p>
            Click the star icon next to any candidate in the Data Table or use the Bulk Shortlist action
            to compare top applicants side by side.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn btn-primary" onClick={onGoToCandidates}>
              <Users size={14} />
              Browse Candidate Table
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">SMART CANDIDATE SHORTLIST</span>
          <h2>Side-by-Side Comparison ({shortlistedCandidates.length})</h2>
          <p>
            Compare shortlisted candidates using existing profile records: company,
            education, expected salary, applied date, and job stages.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-danger-outline"
          onClick={onClearAllShortlist}
        >
          <Trash2 size={14} />
          Clear Shortlist
        </button>
      </div>

      <div className="compare-grid">
        {shortlistedCandidates.map((candidate) => (
          <article className="compare-card" key={candidate.id}>
            <div className="compare-card-head">
              <div className="compare-identity">
                <span className="row-avatar">{getInitials(candidate.name)}</span>
                <div>
                  <h3>{candidate.name}</h3>
                  <span>{candidate.email}</span>
                </div>
              </div>
              <button
                type="button"
                className="star-btn active"
                onClick={() => onRemoveShortlist(candidate.id)}
                title="Remove from shortlist"
              >
                <Star size={15} fill="currentColor" />
              </button>
            </div>

            <dl className="compare-specs">
              <div>
                <dt>Current Company</dt>
                <dd>{candidate.currentCompany}</dd>
              </div>
              <div>
                <dt>Experience &amp; Location</dt>
                <dd>
                  {candidate.experienceYears} yrs · {candidate.location}
                </dd>
              </div>
              <div>
                <dt>Expected Salary</dt>
                <dd className="salary-highlight">{formatINR(candidate.expectedSalary)}</dd>
              </div>
              <div>
                <dt>Applied Date</dt>
                <dd>{formatDateLabel(candidate.appliedDate)}</dd>
              </div>
              <div>
                <dt>Highest Education</dt>
                <dd>
                  {candidate.education[0]?.degree} — {candidate.education[0]?.college}
                </dd>
              </div>
              <div>
                <dt>Review Status</dt>
                <dd>{candidate.reviewed ? "Reviewed ✓" : "Awaiting Review"}</dd>
              </div>
            </dl>

            <div className="compare-jobs">
              <span>Associated Job Stages ({candidate.jobsAssociated.length})</span>
              <ul>
                {candidate.jobsAssociated.map((job) => (
                  <li key={job.id}>
                    <span>{job.title}</span>
                    <b>{job.stage}</b>
                  </li>
                ))}
              </ul>
            </div>

            <div className="compare-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onOpenProfile(candidate.id)}
              >
                <Eye size={13} />
                Profile
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onScheduleInterview(candidate)}
              >
                <CalendarDays size={13} />
                Interview
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
