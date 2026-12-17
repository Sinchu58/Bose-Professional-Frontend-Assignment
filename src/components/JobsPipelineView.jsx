import { useMemo } from "react";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { APPLICATION_STAGES, JOB_CATALOG } from "../data/mockCandidates.js";

export default function JobsPipelineView({ candidates, onOpenJobInTable }) {
  const jobStats = useMemo(() => {
    const map = JOB_CATALOG.reduce((acc, job) => {
      acc[job.jobTitle] = {
        jobId: job.jobId,
        title: job.jobTitle,
        candidateCount: 0,
        stages: APPLICATION_STAGES.reduce((sAcc, stage) => {
          sAcc[stage] = 0;
          return sAcc;
        }, {}),
      };
      return acc;
    }, {});

    for (const c of candidates) {
      const seenJobs = new Set();
      for (const job of c.jobsAssociated) {
        const entry = map[job.jobTitle];
        if (!entry) continue;
        if (!seenJobs.has(job.jobTitle)) {
          entry.candidateCount += 1;
          seenJobs.add(job.jobTitle);
        }
        if (entry.stages[job.currentStage] !== undefined) {
          entry.stages[job.currentStage] += 1;
        }
      }
    }

    return JOB_CATALOG.map((j) => map[j.jobTitle]);
  }, [candidates]);

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="section-heading" style={{ marginBottom: 0 }}>
          <div>
            <h2>Job-wise Recruitment Progress</h2>
            <p>Live application counts calculated from candidate job associations.</p>
          </div>
        </div>
      </section>

      <section className="job-grid" aria-label="Job role pipelines">
        {jobStats.map((job) => (
          <article className="job-card" key={job.jobId}>
            <div className="job-card-top">
              <span className="job-icon">
                <BriefcaseBusiness size={18} />
              </span>
              <span className="job-pill">{job.jobId}</span>
            </div>

            <h3>{job.title}</h3>
            <strong className="job-total tabular-nums">
              {job.candidateCount.toLocaleString("en-IN")} candidates
            </strong>

            <div className="job-stage-list">
              {APPLICATION_STAGES.map((stage) => (
                <div key={stage}>
                  <span>{stage}</span>
                  <strong className="tabular-nums">
                    {job.stages[stage].toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => onOpenJobInTable(job.title)}
            >
              View in Candidate Table
              <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
