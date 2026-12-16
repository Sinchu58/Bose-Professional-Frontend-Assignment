import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Star,
  Users
} from "lucide-react";
import { JOBS, STAGES, formatINR } from "../data/mockCandidates";

export default function DashboardOverview({
  candidates,
  appointments,
  onDrillDownStage,
  onDrillDownJob,
  onDrillDownPending,
  onOpenCandidates
}) {
  const insights = useMemo(() => {
    const total = candidates.length;
    let reviewedCount = 0;
    let shortlistedCount = 0;
    let activeInterviewCandidates = 0;
    let selectedCandidates = 0;
    let salarySum = 0;

    const stageCounts = STAGES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});

    const jobCounts = JOBS.reduce((acc, j) => {
      acc[j] = 0;
      return acc;
    }, {});

    for (const c of candidates) {
      if (c.reviewed) reviewedCount += 1;
      if (c.shortlisted) shortlistedCount += 1;
      salarySum += c.expectedSalary;

      let hasInterview = false;
      let hasSelected = false;

      for (const job of c.jobsAssociated) {
        if (stageCounts[job.stage] !== undefined) {
          stageCounts[job.stage] += 1;
        }
        if (jobCounts[job.title] !== undefined) {
          jobCounts[job.title] += 1;
        }
        if (job.stage === "Interview" || job.stage === "Technical Round") {
          hasInterview = true;
        }
        if (job.stage === "Selected") {
          hasSelected = true;
        }
      }

      if (hasInterview) activeInterviewCandidates += 1;
      if (hasSelected) selectedCandidates += 1;
    }

    const totalApplications = Object.values(stageCounts).reduce((a, b) => a + b, 0);
    const maxStageCount = Math.max(1, ...Object.values(stageCounts));

    const topJobs = Object.entries(jobCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxJobCount = topJobs.length > 0 ? Math.max(1, topJobs[0][1]) : 1;

    return {
      total,
      reviewedCount,
      pendingCount: total - reviewedCount,
      shortlistedCount,
      activeInterviewCandidates,
      selectedCandidates,
      avgSalary: total > 0 ? Math.round(salarySum / total) : 0,
      totalApplications,
      stageCounts,
      maxStageCount,
      topJobs,
      maxJobCount
    };
  }, [candidates]);

  return (
    <div className="page-stack">
      {/* KPI Cards */}
      <section className="stats-grid" aria-label="Key recruitment metrics">
        <article className="stat-card">
          <div className="stat-top">
            <span>Total Candidate Pool</span>
            <Users size={18} className="stat-icon" />
          </div>
          <strong>{insights.total.toLocaleString("en-IN")}</strong>
          <small>{insights.totalApplications.toLocaleString("en-IN")} total job applications</small>
        </article>

        <article className="stat-card stat-card-action" onClick={onDrillDownPending}>
          <div className="stat-top">
            <span>Awaiting Recruiter Review</span>
            <Clock size={18} className="stat-icon warn" />
          </div>
          <strong>{insights.pendingCount.toLocaleString("en-IN")}</strong>
          <small>
            {insights.reviewedCount.toLocaleString("en-IN")} reviewed · Click to filter pending
          </small>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span>In Active Interviews</span>
            <BriefcaseBusiness size={18} className="stat-icon" />
          </div>
          <strong>{insights.activeInterviewCandidates.toLocaleString("en-IN")}</strong>
          <small>{appointments.length} scheduled interviews</small>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span>Offers / Selected</span>
            <CheckCircle2 size={18} className="stat-icon success" />
          </div>
          <strong>{insights.selectedCandidates.toLocaleString("en-IN")}</strong>
          <small>Avg expected CTC: {formatINR(insights.avgSalary)}</small>
        </article>
      </section>

      {/* Two-Column Pipeline Intelligence */}
      <div className="insights-grid">
        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Applications Across Pipeline Stages</h2>
              <p>Calculated live from all {insights.total.toLocaleString("en-IN")} candidate records. Click any stage to inspect.</p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenCandidates}>
              Open Discovery Table <ArrowRight size={13} />
            </button>
          </div>

          <div className="stage-bars">
            {STAGES.map((stage) => {
              const count = insights.stageCounts[stage] || 0;
              const pct = Math.round((count / insights.maxStageCount) * 100);
              return (
                <button
                  type="button"
                  key={stage}
                  className="stage-row stage-row-btn"
                  onClick={() => onDrillDownStage(stage)}
                  title={`Filter candidates with ${stage} stage`}
                >
                  <span>{stage}</span>
                  <div className="stage-track">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                  <strong>{count.toLocaleString("en-IN")}</strong>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <div>
              <h2>Highest Application Volume Roles</h2>
              <p>Top job pipelines ranked by current active associations.</p>
            </div>
          </div>

          <div className="stage-bars">
            {insights.topJobs.map(([jobTitle, count]) => {
              const pct = Math.round((count / insights.maxJobCount) * 100);
              return (
                <button
                  type="button"
                  key={jobTitle}
                  className="stage-row stage-row-btn"
                  onClick={() => onDrillDownJob(jobTitle)}
                  title={`View ${jobTitle} candidates`}
                >
                  <span>{jobTitle}</span>
                  <div className="stage-track">
                    <i className="track-alt" style={{ width: `${pct}%` }} />
                  </div>
                  <strong>{count.toLocaleString("en-IN")}</strong>
                </button>
              );
            })}
          </div>

          <div className="attention-box">
            <div className="attention-item">
              <AlertTriangle size={16} />
              <div>
                <strong>{insights.pendingCount.toLocaleString("en-IN")} applications need initial review</strong>
                <span>Jump directly to unreviewed profiles in the Candidate Table.</span>
              </div>
              <button type="button" className="text-btn" onClick={onDrillDownPending}>
                Review →
              </button>
            </div>

            <div className="attention-item">
              <Star size={16} />
              <div>
                <strong>{insights.shortlistedCount} candidates in Smart Shortlist</strong>
                <span>Star candidates in the table to compare them side by side.</span>
              </div>
            </div>

            <div className="attention-item">
              <CalendarDays size={16} />
              <div>
                <strong>{appointments.length} upcoming interview{appointments.length === 1 ? "" : "s"}</strong>
                <span>Schedule and manage panel slots from any candidate profile.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
