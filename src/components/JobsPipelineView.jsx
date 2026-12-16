import { useMemo } from "react";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";
import { JOBS, STAGES } from "../data/mockCandidates";

export default function JobsPipelineView({ candidates, onOpenJobInTable }) {
  const jobStats = useMemo(() => {
    const map = JOBS.reduce((acc, title) => {
      acc[title] = {
        title,
        candidateCount: 0,
        stages: STAGES.reduce((sAcc, stage) => {
          sAcc[stage] = 0;
          return sAcc;
        }, {})
      };
      return acc;
    }, {});

    for (const c of candidates) {
      const seenJobs = new Set();
      for (const job of c.jobsAssociated) {
        const entry = map[job.title];
        if (!entry) continue;
        if (!seenJobs.has(job.title)) {
          entry.candidateCount += 1;
          seenJobs.add(job.title);
        }
        if (entry.stages[job.stage] !== undefined) {
          entry.stages[job.stage] += 1;
        }
      }
    }

    return JOBS.map((title) => map[title]);
  }, [candidates]);

  return (
    <section className="job-grid" aria-label="Job role pipelines">
      {jobStats.map((job) => (
        <article className="job-card" key={job.title}>
          <div className="job-card-top">
            <BriefcaseBusiness size={20} className="job-icon" />
            <span className="job-pill">Active Role</span>
          </div>
          <h3>{job.title}</h3>
          <strong className="job-total">
            {job.candidateCount.toLocaleString("en-IN")} candidates
          </strong>

          <div className="job-stage-list">
            {STAGES.map((stage) => (
              <div key={stage}>
                <span>{stage}</span>
                <b>{job.stages[stage].toLocaleString("en-IN")}</b>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-outline btn-full"
            onClick={() => onOpenJobInTable(job.title)}
          >
            View in Candidate Table
            <ArrowRight size={14} />
          </button>
        </article>
      ))}
    </section>
  );
}
