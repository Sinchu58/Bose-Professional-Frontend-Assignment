import { useEffect } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  X,
} from "lucide-react";
import {
  formatDate,
  getInitials,
  getOrderedJobs,
} from "../utils/candidateUtils.js";
import InlineSalaryEditor from "./InlineSalaryEditor.jsx";
import StageEditor from "./StageEditor.jsx";

export default function CandidateProfileModal({
  candidate,
  appliedConditions = [],
  appointments = [],
  onClose,
  onUpdateJobStage,
  onUpdateSalary,
  onToggleReviewed,
  onScheduleInterview,
}) {
  useEffect(() => {
    if (!candidate) return undefined;
    function onKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [candidate, onClose]);

  if (!candidate) return null;

  const orderedJobs = getOrderedJobs(candidate.jobsAssociated, appliedConditions);
  const candidateAppointments = appointments.filter(
    (item) => item.candidateId === candidate.id
  );

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div className="modal-identity">
            <div className="profile-avatar-lg">{getInitials(candidate.name)}</div>
            <div className="modal-title-block">
              <div className="modal-title-row">
                <h2 id="profile-modal-title">{candidate.name}</h2>
                <span
                  className={
                    candidate.reviewed ? "reviewed-badge" : "pending-badge"
                  }
                >
                  {candidate.reviewed ? "Reviewed" : "Pending Review"}
                </span>
              </div>
              <p className="modal-subtitle">
                {candidate.id}
                {candidate.currentCompany
                  ? ` · ${candidate.currentCompany}`
                  : " · Fresher / Company Unspecified"}
                {candidate.location ? ` · ${candidate.location}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-icon-remove"
            onClick={onClose}
            aria-label="Close candidate profile"
          >
            <X size={16} />
          </button>
        </header>

        <div className="modal-body">
          <dl className="profile-details-grid">
            <div className="profile-detail-item">
              <dt><Mail size={13} /> Email</dt>
              <dd className="break-all">{candidate.email}</dd>
            </div>
            <div className="profile-detail-item">
              <dt><Phone size={13} /> Mobile Number</dt>
              <dd>{candidate.mobileNumber || "Not provided"}</dd>
            </div>
            <div className="profile-detail-item">
              <dt><Building2 size={13} /> Current Company</dt>
              <dd>{candidate.currentCompany || "Not specified"}</dd>
            </div>
            <div className="profile-detail-item">
              <dt><MapPin size={13} /> Location &amp; Experience</dt>
              <dd>
                {candidate.location || "India"} · {candidate.experienceYears} yrs
              </dd>
            </div>
            <div className="profile-detail-item">
              <dt><CalendarDays size={13} /> Applied Date</dt>
              <dd className="tabular-nums">{formatDate(candidate.appliedDate)}</dd>
            </div>
            <div className="profile-detail-item">
              <dt>Expected Salary</dt>
              <dd>
                <InlineSalaryEditor
                  value={candidate.expectedSalary}
                  candidateName={candidate.name}
                  onSave={(nextSalary) => onUpdateSalary(candidate.id, nextSalary)}
                />
              </dd>
            </div>
          </dl>

          <div className="modal-section">
            <h3>
              <BriefcaseBusiness size={15} />
              Jobs Associated ({candidate.jobsAssociated.length})
            </h3>
            <ul className="modal-list">
              {orderedJobs.map((job) => (
                <li className="modal-job-row" key={job.jobId}>
                  <div>
                    <span className="modal-job-title">{job.jobTitle}</span>
                    <span className="modal-job-id">{job.jobId}</span>
                  </div>
                  <StageEditor
                    stage={job.currentStage}
                    label={`Stage for ${candidate.name} — ${job.jobTitle}`}
                    onChange={(nextStage) =>
                      onUpdateJobStage(candidate.id, job.jobId, nextStage)
                    }
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="modal-section">
            <h3>
              <GraduationCap size={15} />
              Education History ({candidate.education.length})
            </h3>
            <ul className="modal-list">
              {candidate.education.map((edu, idx) => (
                <li
                  className="modal-edu-row"
                  key={`${candidate.id}-modal-edu-${idx}`}
                >
                  <strong>{edu.qualification}</strong>
                  <span>
                    {edu.institution}
                    {edu.graduationYear ? ` · Class of ${edu.graduationYear}` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {candidateAppointments.length > 0 && (
            <div className="modal-section">
              <h3>
                <CalendarDays size={15} />
                Scheduled Interviews ({candidateAppointments.length})
              </h3>
              <ul className="modal-list">
                {candidateAppointments.map((appt) => (
                  <li className="modal-edu-row" key={appt.id}>
                    <strong>
                      {appt.round} — {appt.job}
                    </strong>
                    <span>
                      {formatDate(appt.date)} at {appt.time} · Interviewer:{" "}
                      {appt.interviewer}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <footer className="modal-footer">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
          >
            <ArrowLeft size={14} />
            Back to Candidates
          </button>

          <div className="modal-footer-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onToggleReviewed(candidate.id)}
            >
              <CheckCircle2 size={14} />
              {candidate.reviewed ? "Mark as Unreviewed" : "Mark as Reviewed"}
            </button>

            {onScheduleInterview && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onScheduleInterview(candidate)}
              >
                <CalendarDays size={14} />
                Schedule Interview
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}
