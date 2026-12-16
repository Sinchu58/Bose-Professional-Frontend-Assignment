import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Star,
  X
} from "lucide-react";
import {
  STAGES,
  formatDateLabel,
  formatINR,
  getInitials
} from "../data/mockCandidates";

export default function CandidateProfileModal({
  candidate,
  appointments,
  onClose,
  onUpdateJobStage,
  onUpdateSalary,
  onToggleReviewed,
  onToggleShortlist,
  onScheduleInterview
}) {
  const [salaryInput, setSalaryInput] = useState(
    candidate ? String(candidate.expectedSalary) : ""
  );
  const [salaryError, setSalaryError] = useState("");

  useEffect(() => {
    if (candidate) {
      setSalaryInput(String(candidate.expectedSalary));
      setSalaryError("");
    }
  }, [candidate]);

  useEffect(() => {
    if (!candidate) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [candidate, onClose]);

  if (!candidate) return null;

  const candidateAppointments = appointments.filter(
    (appt) => Number(appt.candidateId) === candidate.id
  );

  function handleSalarySave(e) {
    e.preventDefault();
    const num = Number(salaryInput);
    if (!Number.isFinite(num) || num <= 0) {
      setSalaryError("Please enter a valid positive annual salary.");
      return;
    }
    onUpdateSalary(candidate.id, Math.round(num));
    setSalaryError("");
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="profile-dialog">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close candidate profile"
        >
          <X size={18} />
        </button>

        <div className="profile-header">
          <div className="profile-avatar-lg">{getInitials(candidate.name)}</div>
          <div>
            <span className="eyebrow">CANDIDATE PROFILE #{candidate.id}</span>
            <h2 id="profile-modal-title">{candidate.name}</h2>
            <div className="profile-meta-chips">
              <span>
                <Building2 size={13} /> {candidate.currentCompany}
              </span>
              <span>
                <MapPin size={13} /> {candidate.location}
              </span>
              <span>
                <BriefcaseBusiness size={13} /> {candidate.experienceYears} yrs exp
              </span>
            </div>
          </div>
        </div>

        <div className="profile-action-strip">
          <button
            type="button"
            className={`review-toggle ${candidate.reviewed ? "done" : ""}`}
            onClick={() => onToggleReviewed(candidate.id)}
          >
            {candidate.reviewed ? "Reviewed ✓" : "Mark as Reviewed"}
          </button>

          <button
            type="button"
            className={`btn btn-outline btn-sm ${candidate.shortlisted ? "shortlisted-btn" : ""}`}
            onClick={() => onToggleShortlist(candidate.id)}
          >
            <Star size={14} fill={candidate.shortlisted ? "currentColor" : "none"} />
            {candidate.shortlisted ? "Shortlisted" : "Add to Shortlist"}
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onScheduleInterview(candidate)}
          >
            <CalendarDays size={14} />
            Schedule Interview
          </button>
        </div>

        <div className="profile-contact-grid">
          <div className="profile-info-item">
            <Mail size={15} />
            <div>
              <span>Email</span>
              <strong>{candidate.email}</strong>
            </div>
          </div>
          <div className="profile-info-item">
            <Phone size={15} />
            <div>
              <span>Mobile Number</span>
              <strong>{candidate.mobile}</strong>
            </div>
          </div>
          <div className="profile-info-item">
            <CalendarDays size={15} />
            <div>
              <span>Applied Date</span>
              <strong>{formatDateLabel(candidate.appliedDate)}</strong>
            </div>
          </div>
        </div>

        <form className="profile-salary-box" onSubmit={handleSalarySave}>
          <div>
            <label htmlFor="profile-salary-input">Expected Annual Salary (₹)</label>
            <span className="muted">Current: {formatINR(candidate.expectedSalary)}</span>
          </div>
          <div className="profile-salary-controls">
            <input
              id="profile-salary-input"
              type="number"
              min="1"
              step="10000"
              value={salaryInput}
              onChange={(e) => {
                setSalaryInput(e.target.value);
                setSalaryError("");
              }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={14} />
              Update
            </button>
          </div>
          {salaryError && <span className="inline-err">{salaryError}</span>}
        </form>

        <h3>Jobs Associated ({candidate.jobsAssociated.length})</h3>
        <div className="profile-jobs-list">
          {candidate.jobsAssociated.map((job) => (
            <div className="profile-job" key={job.id}>
              <div>
                <strong>{job.title}</strong>
                <span>Application ID: {job.id}</span>
              </div>
              <select
                aria-label={`Update stage for ${job.title}`}
                value={job.stage}
                onChange={(e) => onUpdateJobStage(candidate.id, job.id, e.target.value)}
              >
                {STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <h3>
          <GraduationCap size={16} /> Education History ({candidate.education.length})
        </h3>
        <div className="profile-edu-list">
          {candidate.education.map((edu, idx) => (
            <div className="profile-edu-card" key={`${candidate.id}-modal-edu-${idx}`}>
              <strong>{edu.degree}</strong>
              <span>
                {edu.college} {edu.year ? `· Class of ${edu.year}` : ""}
              </span>
            </div>
          ))}
        </div>

        {candidateAppointments.length > 0 && (
          <>
            <h3>Scheduled Interviews ({candidateAppointments.length})</h3>
            <div className="profile-edu-list">
              {candidateAppointments.map((appt) => (
                <div className="profile-edu-card" key={appt.id}>
                  <strong>
                    {appt.round} — {appt.job}
                  </strong>
                  <span>
                    {formatDateLabel(appt.date)} at {appt.time} · Interviewer:{" "}
                    {appt.interviewer || "Hiring Panel"}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
