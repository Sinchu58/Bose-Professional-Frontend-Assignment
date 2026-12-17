import { useMemo } from "react";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Filter,
  Users,
} from "lucide-react";
import { APPLICATION_STAGES, JOBS } from "../data/mockCandidates.js";
import {
  formatDate,
  formatSalary,
  getInitials,
  getStageToneClass,
} from "../utils/candidateUtils.js";

export default function DashboardOverview({
  candidates,
  onDrillDownStage,
  onDrillDownJob,
  onOpenFilterView,
  onOpenDataTable,
  onOpenProfile,
}) {
  const insights = useMemo(() => {
    const total = candidates.length;
    let activeApplications = 0;
    let candidatesInInterview = 0;
    let hiredCandidates = 0;

    const stageCounts = APPLICATION_STAGES.reduce((acc, stage) => {
      acc[stage] = 0;
      return acc;
    }, {});

    const jobCounts = JOBS.reduce((acc, title) => {
      acc[title] = 0;
      return acc;
    }, {});

    for (const c of candidates) {
      let hasInterview = false;
      let hasHired = false;

      for (const job of c.jobsAssociated) {
        if (job.currentStage !== "Rejected") {
          activeApplications += 1;
        }
        if (stageCounts[job.currentStage] !== undefined) {
          stageCounts[job.currentStage] += 1;
        }
        if (jobCounts[job.jobTitle] !== undefined) {
          jobCounts[job.jobTitle] += 1;
        }
        if (job.currentStage === "Interview" || job.currentStage === "Technical Round") {
          hasInterview = true;
        }
        if (job.currentStage === "Hired") {
          hasHired = true;
        }
      }

      if (hasInterview) candidatesInInterview += 1;
      if (hasHired) hiredCandidates += 1;
    }

    const totalApplications = Object.values(stageCounts).reduce((a, b) => a + b, 0);
    const maxStageCount = Math.max(1, ...Object.values(stageCounts));

    const topJobs = Object.entries(jobCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxJobCount = topJobs.length > 0 ? Math.max(1, topJobs[0][1]) : 1;

    const recentCandidates = [...candidates]
      .filter((c) => Boolean(c.appliedDate))
      .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
      .slice(0, 6);

    return {
      total,
      activeApplications,
      candidatesInInterview,
      hiredCandidates,
      totalApplications,
      stageCounts,
      maxStageCount,
      topJobs,
      maxJobCount,
      recentCandidates,
    };
  }, [candidates]);

  return (
    <div className="page-stack">
      <div className="dashboard-summary-strip">
        <div className="dashboard-summary-copy">
          <span className="summary-tag">Talent Acquisition Summary</span>
          <h2>Manage applications with clarity and precision.</h2>
          <p>
            Search across {insights.total.toLocaleString("en-IN")} candidate profiles,
            build multi-condition queries, and update stages inline.
          </p>
        </div>
        <div className="dashboard-summary-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenFilterView}
          >
            <Filter size={14} strokeWidth={1.8} />
            Open Filter View
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenDataTable}
          >
            Open Data Table
            <ArrowRight size={14} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="stats-grid" aria-label="Key recruitment metrics">
        <button
          type="button"
          className="stat-card stat-card-action"
          onClick={onOpenDataTable}
        >
          <div className="stat-top">
            <span>Total Candidates</span>
            <Users size={16} strokeWidth={1.75} className="stat-icon" />
          </div>
          <strong className="tabular-nums">
            {insights.total.toLocaleString("en-IN")}
          </strong>
          <small>
            {insights.totalApplications.toLocaleString("en-IN")} total job applications
          </small>
        </button>

        <button
          type="button"
          className="stat-card stat-card-action"
          onClick={onOpenDataTable}
        >
          <div className="stat-top">
            <span>Active Applications</span>
            <BriefcaseBusiness size={16} strokeWidth={1.75} className="stat-icon" />
          </div>
          <strong className="tabular-nums">
            {insights.activeApplications.toLocaleString("en-IN")}
          </strong>
          <small>Non-rejected applications across roles</small>
        </button>

        <button
          type="button"
          className="stat-card stat-card-action"
          onClick={() => onDrillDownStage("Interview")}
        >
          <div className="stat-top">
            <span>Candidates in Interview</span>
            <Users size={16} strokeWidth={1.75} className="stat-icon warn" />
          </div>
          <strong className="tabular-nums">
            {insights.candidatesInInterview.toLocaleString("en-IN")}
          </strong>
          <small>Interview &amp; Technical Round · Filter</small>
        </button>

        <button
          type="button"
          className="stat-card stat-card-action"
          onClick={() => onDrillDownStage("Hired")}
        >
          <div className="stat-top">
            <span>Hired Candidates</span>
            <Award size={16} strokeWidth={1.75} className="stat-icon success" />
          </div>
          <strong className="tabular-nums">
            {insights.hiredCandidates.toLocaleString("en-IN")}
          </strong>
          <small>Placed across open positions · Filter</small>
        </button>
      </section>

      <div className="insights-grid">
        {/* Recruitment Pipeline Overview */}
        <section className="panel" aria-label="Recruitment pipeline overview">
          <div className="section-heading">
            <div>
              <h2>Recruitment Pipeline Overview</h2>
              <p>Applications per stage — click any stage to filter</p>
            </div>
          </div>

          <div className="stage-bars">
            {APPLICATION_STAGES.map((stage) => {
              const count = insights.stageCounts[stage] ?? 0;
              const pct = Math.round((count / insights.maxStageCount) * 100);
              const share =
                insights.totalApplications > 0
                  ? Math.round((count / insights.totalApplications) * 100)
                  : 0;
              return (
                <button
                  key={stage}
                  type="button"
                  className="stage-row stage-row-btn"
                  onClick={() => onDrillDownStage(stage)}
                >
                  <span className="stage-row-label">{stage}</span>
                  <div className="stage-track">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                  <span className="stage-row-metric tabular-nums">
                    <strong>{count.toLocaleString("en-IN")}</strong>
                    <small>{share}%</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Top Open Roles */}
        <section className="panel" aria-label="Top open roles">
          <div className="section-heading">
            <div>
              <h2>Top Roles by Volume</h2>
              <p>Click a role to inspect matching candidates</p>
            </div>
          </div>

          <div className="stage-bars">
            {insights.topJobs.map(([jobTitle, count]) => {
              const pct = Math.round((count / insights.maxJobCount) * 100);
              const share =
                insights.totalApplications > 0
                  ? Math.round((count / insights.totalApplications) * 100)
                  : 0;
              return (
                <button
                  key={jobTitle}
                  type="button"
                  className="stage-row stage-row-btn"
                  onClick={() => onDrillDownJob(jobTitle)}
                >
                  <span className="stage-row-label">{jobTitle}</span>
                  <div className="stage-track">
                    <i className="is-charcoal" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="stage-row-metric tabular-nums">
                    <strong>{count.toLocaleString("en-IN")}</strong>
                    <small>{share}%</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recently Applied Candidates */}
      <section className="panel recent-panel" aria-label="Recently applied candidates">
        <div className="section-heading recent-heading">
          <div>
            <h2>Recently Applied Candidates</h2>
            <p>Latest applications — select any candidate to inspect their profile</p>
          </div>
          <button
            type="button"
            className="btn-link"
            onClick={onOpenDataTable}
          >
            View all in Data Table
          </button>
        </div>

        <div className="recent-list">
          {insights.recentCandidates.map((candidate) => {
            const primaryJob = candidate.jobsAssociated[0];
            return (
              <button
                key={candidate.id}
                type="button"
                className="recent-row"
                onClick={() => onOpenProfile(candidate)}
              >
                <div className="recent-identity">
                  <span className="row-avatar">{getInitials(candidate.name)}</span>
                  <div className="recent-meta">
                    <strong>{candidate.name}</strong>
                    <span>
                      {candidate.email}
                      {candidate.currentCompany ? ` · ${candidate.currentCompany}` : ""}
                    </span>
                  </div>
                </div>

                <div className="recent-job-info">
                  {primaryJob ? (
                    <>
                      <span className="recent-job-title">{primaryJob.jobTitle}</span>
                      <span className={`stage-pill ${getStageToneClass(primaryJob.currentStage)}`}>
                        {primaryJob.currentStage}
                      </span>
                    </>
                  ) : (
                    <span className="muted-text">No associated jobs</span>
                  )}
                </div>

                <div className="recent-metrics tabular-nums">
                  <strong>{formatSalary(candidate.expectedSalary)}</strong>
                  <span>Applied {formatDate(candidate.appliedDate)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
