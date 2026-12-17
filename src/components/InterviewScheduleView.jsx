import { useMemo, useState } from "react";
import { CalendarDays, Plus, Search, Trash2, X } from "lucide-react";
import { formatDate, todayISO } from "../utils/candidateUtils.js";

const INTERVIEW_ROUNDS = [
  "Initial Screening",
  "Technical Round 1",
  "Technical Round 2 / System Design",
  "Hiring Manager Round",
  "HR & Offer Discussion",
];

export default function InterviewScheduleView({
  candidates,
  appointments,
  draftAppointment,
  showForm,
  onToggleForm,
  onChangeDraft,
  onCreateAppointment,
  onCancelAppointment,
  onOpenProfile,
}) {
  const [candidateQuery, setCandidateQuery] = useState("");
  const [formError, setFormError] = useState("");

  const matchingCandidates = useMemo(() => {
    const q = candidateQuery.trim().toLowerCase();
    const list = q
      ? candidates.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.id.toLowerCase().includes(q)
        )
      : candidates;
    return list.slice(0, 60);
  }, [candidates, candidateQuery]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === draftAppointment.candidateId) ?? null,
    [candidates, draftAppointment.candidateId]
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (!draftAppointment.candidateId) {
      setFormError("Please select a candidate.");
      return;
    }
    if (!draftAppointment.job) {
      setFormError("Please choose an associated job role.");
      return;
    }
    if (!draftAppointment.interviewer.trim()) {
      setFormError("Please enter the interviewer name.");
      return;
    }
    if (!draftAppointment.date || !draftAppointment.time) {
      setFormError("Please select both interview date and time.");
      return;
    }
    if (draftAppointment.date < todayISO()) {
      setFormError("Please choose today or a future date.");
      return;
    }
    setFormError("");
    onCreateAppointment();
  }

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Interview Schedule</h2>
            <p>
              Create, track, and manage candidate interviews across all{" "}
              {candidates.length.toLocaleString("en-IN")} records.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onToggleForm(!showForm)}
          >
            {showForm ? <X size={15} /> : <Plus size={15} />}
            {showForm ? "Close Form" : "Schedule Interview"}
          </button>
        </div>

        {showForm && (
          <form className="schedule-form" onSubmit={handleSubmit}>
            <div className="schedule-grid">
              <label className="field">
                <span>Search Candidate (Name, Email, or ID)</span>
                <div className="quick-search-wrapper">
                  <Search size={14} className="search-icon" />
                  <input
                    type="text"
                    className="quick-search-input"
                    placeholder="Type name or CAND-0001..."
                    value={candidateQuery}
                    onChange={(e) => setCandidateQuery(e.target.value)}
                  />
                </div>
              </label>

              <label className="field">
                <span>Select Candidate</span>
                <select
                  className="control-input"
                  value={draftAppointment.candidateId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const found = candidates.find((c) => c.id === cid);
                    onChangeDraft({
                      ...draftAppointment,
                      candidateId: cid,
                      job: found?.jobsAssociated[0]?.jobTitle || "",
                    });
                  }}
                >
                  <option value="">Choose candidate...</option>
                  {selectedCandidate &&
                    !matchingCandidates.some((c) => c.id === selectedCandidate.id) && (
                      <option value={selectedCandidate.id}>
                        {selectedCandidate.id} · {selectedCandidate.name}
                      </option>
                    )}
                  {matchingCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} · {c.name} ({c.currentCompany || "Fresher"})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Associated Job</span>
                <select
                  className="control-input"
                  value={draftAppointment.job}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, job: e.target.value })
                  }
                >
                  <option value="">Select job...</option>
                  {selectedCandidate?.jobsAssociated.map((job) => (
                    <option key={job.jobId} value={job.jobTitle}>
                      {job.jobTitle} ({job.currentStage})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Interview Round</span>
                <select
                  className="control-input"
                  value={draftAppointment.round}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, round: e.target.value })
                  }
                >
                  {INTERVIEW_ROUNDS.map((round) => (
                    <option key={round} value={round}>
                      {round}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Interview Date</span>
                <input
                  type="date"
                  className="control-input"
                  min={todayISO()}
                  value={draftAppointment.date}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, date: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Interview Time</span>
                <input
                  type="time"
                  className="control-input"
                  value={draftAppointment.time}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, time: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Interviewer</span>
                <input
                  type="text"
                  className="control-input"
                  placeholder="Interviewer name"
                  value={draftAppointment.interviewer}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draftAppointment,
                      interviewer: e.target.value,
                    })
                  }
                />
              </label>

              <label className="field">
                <span>Notes</span>
                <input
                  type="text"
                  className="control-input"
                  placeholder="Optional discussion topics"
                  value={draftAppointment.notes}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, notes: e.target.value })
                  }
                />
              </label>
            </div>

            {formError && (
              <p className="filter-error" role="alert">
                {formError}
              </p>
            )}

            <div className="schedule-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onToggleForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Interview
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Scheduled Interviews ({appointments.length})</h2>
            <p>Upcoming recruiter and hiring manager panels</p>
          </div>
        </div>

        {appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarDays size={24} />
            </div>
            <h3>No interviews scheduled yet</h3>
            <p>
              Use Schedule Interview above or open any Candidate Profile to book an interview slot.
            </p>
          </div>
        ) : (
          <div className="schedule-list">
            {appointments.map((item) => {
              const candidate = candidates.find((c) => c.id === item.candidateId);
              return (
                <article className="schedule-card" key={item.id}>
                  <div>
                    <span className="eyebrow">{item.round}</span>
                    <h3>
                      {candidate ? (
                        <button
                          type="button"
                          className="btn-link"
                          style={{ padding: 0, fontSize: "15px" }}
                          onClick={() => onOpenProfile(candidate)}
                        >
                          {candidate.name}
                        </button>
                      ) : (
                        item.candidateId
                      )}{" "}
                      — {item.job}
                    </h3>
                    <p>
                      {formatDate(item.date)} · {item.time} · Interviewer: {item.interviewer}
                    </p>
                    {item.notes && <p className="schedule-notes">{item.notes}</p>}
                  </div>

                  <button
                    type="button"
                    className="btn-icon-remove"
                    onClick={() => onCancelAppointment(item.id)}
                    aria-label="Cancel interview"
                    title="Cancel interview"
                  >
                    <Trash2 size={15} />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
