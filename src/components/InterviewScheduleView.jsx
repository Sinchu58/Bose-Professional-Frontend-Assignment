import { useMemo, useState } from "react";
import { CalendarDays, Plus, Search, Trash2, X } from "lucide-react";
import { formatDateLabel, todayISO } from "../data/mockCandidates";

const INTERVIEW_ROUNDS = [
  "Initial Screening",
  "Technical Round 1",
  "Technical Round 2 / System Design",
  "Hiring Manager Round",
  "HR & Offer Discussion"
];

export default function InterviewScheduleView({
  candidates,
  appointments,
  draftAppointment,
  showForm,
  onToggleForm,
  onChangeDraft,
  onCreateAppointment,
  onCancelAppointment
}) {
  const [candidateQuery, setCandidateQuery] = useState("");
  const [formError, setFormError] = useState("");

  // Quick candidate search inside the scheduler so all 2,500 candidates are reachable!
  const matchingCandidates = useMemo(() => {
    const q = candidateQuery.trim().toLowerCase();
    const list = q
      ? candidates.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            String(c.id) === q
        )
      : candidates;
    return list.slice(0, 60);
  }, [candidates, candidateQuery]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === Number(draftAppointment.candidateId)),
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
    if (!draftAppointment.date || !draftAppointment.time) {
      setFormError("Please select both interview date and time.");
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
              Create, track, and cancel candidate interview slots across all 2,500 records.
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
            <div className="filter-grid">
              <label className="field">
                <span>Search Candidate (Name, Email, or ID)</span>
                <div className="search-field search-compact">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Type name or #ID…"
                    value={candidateQuery}
                    onChange={(e) => setCandidateQuery(e.target.value)}
                  />
                </div>
              </label>

              <label className="field">
                <span>Select Candidate</span>
                <select
                  value={draftAppointment.candidateId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const found = candidates.find((c) => c.id === Number(cid));
                    onChangeDraft({
                      ...draftAppointment,
                      candidateId: cid,
                      job: found?.jobsAssociated[0]?.title || ""
                    });
                  }}
                >
                  <option value="">Choose candidate…</option>
                  {selectedCandidate &&
                    !matchingCandidates.some((c) => c.id === selectedCandidate.id) && (
                      <option value={selectedCandidate.id}>
                        #{selectedCandidate.id} · {selectedCandidate.name} ({selectedCandidate.currentCompany})
                      </option>
                    )}
                  {matchingCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      #{c.id} · {c.name} ({c.currentCompany})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Job Role</span>
                <select
                  value={draftAppointment.job}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, job: e.target.value })
                  }
                >
                  <option value="">Choose associated job…</option>
                  {(selectedCandidate?.jobsAssociated || []).map((j) => (
                    <option key={j.id} value={j.title}>
                      {j.title} ({j.stage})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Interview Round</span>
                <select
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
                <span>Date</span>
                <input
                  type="date"
                  min={todayISO()}
                  value={draftAppointment.date}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, date: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Time</span>
                <input
                  type="time"
                  value={draftAppointment.time}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, time: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Interviewer / Panel</span>
                <input
                  type="text"
                  placeholder="e.g. Sujith Nair (Engineering)"
                  value={draftAppointment.interviewer}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, interviewer: e.target.value })
                  }
                />
              </label>

              <label className="field">
                <span>Notes (Optional)</span>
                <input
                  type="text"
                  placeholder="Focus on React state & performance"
                  value={draftAppointment.notes}
                  onChange={(e) =>
                    onChangeDraft({ ...draftAppointment, notes: e.target.value })
                  }
                />
              </label>
            </div>

            {formError && <p className="error-text">{formError}</p>}

            <div className="filter-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onToggleForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Appointment
              </button>
            </div>
          </form>
        )}

        {appointments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarDays size={26} />
            </div>
            <h3>No Interviews Scheduled Yet</h3>
            <p>
              Click “Schedule Interview” above or open any candidate profile in the table to book a slot.
            </p>
          </div>
        ) : (
          <div className="schedule-list">
            {appointments.map((appt) => (
              <article className="schedule-card" key={appt.id}>
                <div>
                  <div className="schedule-badges">
                    <span className="job-pill">{appt.round}</span>
                    <span className="muted-pill">{appt.job}</span>
                  </div>
                  <h3>{appt.candidateName}</h3>
                  <p>
                    {formatDateLabel(appt.date)} at <strong>{appt.time}</strong> · Interviewer:{" "}
                    {appt.interviewer || "Assigned Hiring Panel"}
                  </p>
                  {appt.notes && <p className="schedule-note">Note: {appt.notes}</p>}
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-danger-outline"
                  onClick={() => onCancelAppointment(appt.id)}
                >
                  <Trash2 size={14} />
                  Cancel Interview
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
