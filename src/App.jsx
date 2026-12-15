
import { useMemo, useState } from "react";
import {
  Users, LayoutDashboard, BriefcaseBusiness, CalendarDays,
  Search, Filter, RotateCcw, ChevronLeft, ChevronRight,
  ChevronDown, ChevronUp, Eye, X, Plus, Mail, Phone, Check
} from "lucide-react";
import "./App.css";

const JOBS = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Java Developer", "Software Engineer", "UI/UX Designer",
  "Data Analyst", "QA Engineer"
];

const STAGES = [
  "Applied", "Screening", "Shortlisted", "Interview",
  "Technical Round", "Selected", "Rejected"
];

const COMPANIES = [
  "Accenture", "Infosys", "Deloitte", "Amazon", "Google",
  "Microsoft", "TCS", "Wipro", "IBM", "Capgemini"
];

const FIRST = [
  "Aarav", "Ananya", "Rahul", "Priya", "Rohan",
  "Sneha", "Arjun", "Meera", "Karan", "Diya",
  "Vikram", "Isha", "Aditya", "Neha", "Varun"
];

const LAST = [
  "Sharma", "Patel", "Reddy", "Kumar", "Singh",
  "Shetty", "Rao", "Mehta", "Das", "Nair"
];

const EMPTY_FILTERS = {
  job: "",
  stage: "",
  company: "",
  minSalary: "",
  maxSalary: ""
};

const today = () => new Date().toISOString().slice(0, 10);

const money = value =>
  `₹${Number(value).toLocaleString("en-IN")}`;

const dateLabel = value =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

function createCandidates() {
  return Array.from({ length: 2345 }, (_, index) => {
    const id = index + 1;
    const first = FIRST[index % FIRST.length];
    const last = LAST[Math.floor(index / FIRST.length) % LAST.length];

    // Between 1 and 8 different associated jobs.
    const jobCount = 1 + (index % JOBS.length);

    const jobsAssociated = Array.from(
      { length: jobCount },
      (_, jobIndex) => ({
        id: `${id}-${jobIndex}`,
        title: JOBS[(index + jobIndex) % JOBS.length],
        stage: STAGES[(index * 2 + jobIndex * 3) % STAGES.length]
      })
    );

    // Dates are distributed across 2025 and 2026.
    const year = 2025 + Math.floor((index % 24) / 12);
    const month = String((index % 12) + 1).padStart(2, "0");
    const day = String((index % 27) + 1).padStart(2, "0");

    const education = [
      {
        degree: "B.E. Computer Science",
        college: "Mangalore Institute of Technology"
      },
      {
        degree: "12th Standard",
        college: "Higher Secondary School"
      },
      {
        degree: "10th Standard",
        college: "High School"
      }
    ];

    // Some records contain additional education entries to test long lists.
    if (index % 5 === 0) {
      education.push({
        degree: "Diploma / Additional Qualification",
        college: "Technical Education Institute"
      });
    }

    if (index % 11 === 0) {
      education.push({
        degree: "Professional Certification",
        college: "Online Learning Institute"
      });
    }

    return {
      id,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@example.com`,
      mobile: `9${String(100000000 + id * 7919).slice(0, 9)}`,
      jobsAssociated,
      currentCompany: COMPANIES[(index * 3) % COMPANIES.length],
      education,
      appliedDate: `${year}-${month}-${day}`,
      expectedSalary: 300000 + ((index * 1379) % 700000),
      reviewed: false
    };
  });
}

// Show the job matching the active job and stage filters first.
function getOrderedJobs(jobs, filters) {
  return [...jobs].sort((a, b) => {
    const aMatches =
      (!filters.job || a.title === filters.job) &&
      (!filters.stage || a.stage === filters.stage);

    const bMatches =
      (!filters.job || b.title === filters.job) &&
      (!filters.stage || b.stage === filters.stage);

    return Number(bMatches) - Number(aMatches);
  });
}

export default function App() {
  const [page, setPage] = useState("welcome");
  const [candidateView, setCandidateView] = useState("filter");

  const [candidates, setCandidates] = useState(createCandidates);

  const [draftFilters, setDraftFilters] = useState({ ...EMPTY_FILTERS });
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS });

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selected, setSelected] = useState([]);
  const [bulkStage, setBulkStage] = useState("");

  const [expandedJobs, setExpandedJobs] = useState([]);
  const [expandedEducation, setExpandedEducation] = useState([]);

  const [profileId, setProfileId] = useState(null);
  const [salaryDrafts, setSalaryDrafts] = useState({});

  const [filterError, setFilterError] = useState("");
  const [message, setMessage] = useState("");

  const [appointments, setAppointments] = useState([]);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  const [appointment, setAppointment] = useState({
    candidateId: "",
    job: "",
    round: "Initial Screening",
    date: today(),
    time: "10:00",
    interviewer: "",
    notes: ""
  });

  function notify(text) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  }

  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = candidates.filter(candidate => {
      const searchValues = [
        candidate.name,
        candidate.email,
        candidate.mobile,
        candidate.currentCompany,
        ...candidate.jobsAssociated.map(job => job.title),
        ...candidate.jobsAssociated.map(job => job.stage)
      ];

      const searchMatch =
        !query ||
        searchValues.some(value =>
          String(value).toLowerCase().includes(query)
        );

      // Job and stage must match the same job association.
      const jobStageMatch = candidate.jobsAssociated.some(job =>
        (!filters.job || job.title === filters.job) &&
        (!filters.stage || job.stage === filters.stage)
      );

      return (
        searchMatch &&
        jobStageMatch &&
        (!filters.company || candidate.currentCompany === filters.company) &&
        (filters.minSalary === "" ||
          candidate.expectedSalary >= Number(filters.minSalary)) &&
        (filters.maxSalary === "" ||
          candidate.expectedSalary <= Number(filters.maxSalary))
      );
    });

    result.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === "date") {
        comparison = a.appliedDate.localeCompare(b.appliedDate);
      } else {
        comparison = a.expectedSalary - b.expectedSalary;
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [candidates, filters, search, sortBy, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCandidates.length / pageSize)
  );

  const safePage = Math.min(pageNumber, totalPages);

  const visibleCandidates = filteredCandidates.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const from = filteredCandidates.length
    ? (safePage - 1) * pageSize + 1
    : 0;

  const to = Math.min(
    safePage * pageSize,
    filteredCandidates.length
  );

  const selectedCandidate = candidates.find(
    candidate => candidate.id === profileId
  );

  const totalApplications = candidates.reduce(
    (total, candidate) => total + candidate.jobsAssociated.length,
    0
  );

  const reviewedCount = candidates.filter(
    candidate => candidate.reviewed
  ).length;

  const pendingCount = candidates.length - reviewedCount;

  const activeFilterCount = Object.values(filters).filter(
    value => value !== ""
  ).length;

  const draftFilterCount = Object.values(draftFilters).filter(
    value => value !== ""
  ).length;

  function applyFilters() {
    const min = draftFilters.minSalary === ""
      ? null
      : Number(draftFilters.minSalary);

    const max = draftFilters.maxSalary === ""
      ? null
      : Number(draftFilters.maxSalary);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setFilterError("Enter valid non-negative salary amounts.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setFilterError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    setFilterError("");
    setFilters({ ...draftFilters });
    setPageNumber(1);
    setSelected([]);
    setExpandedJobs([]);
    setExpandedEducation([]);
    setCandidateView("table");
    notify("Search completed. Matching candidates are displayed.");
  }

  function resetFilters() {
    setDraftFilters({ ...EMPTY_FILTERS });
    setFilters({ ...EMPTY_FILTERS });
    setSearch("");
    setFilterError("");
    setPageNumber(1);
    setSelected([]);
    setExpandedJobs([]);
    setExpandedEducation([]);
  }

  function updateStage(candidateId, jobId, newStage) {
    setCandidates(previous =>
      previous.map(candidate =>
        candidate.id !== candidateId
          ? candidate
          : {
              ...candidate,
              jobsAssociated: candidate.jobsAssociated.map(job =>
                job.id === jobId
                  ? { ...job, stage: newStage }
                  : job
              )
            }
      )
    );

    notify("Candidate stage updated.");
  }

  function saveSalary(candidateId) {
    const raw = salaryDrafts[candidateId];

    if (raw === undefined) return;

    const amount = Number(raw);

    if (
      String(raw).trim() === "" ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setSalaryDrafts(previous => {
        const updated = { ...previous };
        delete updated[candidateId];
        return updated;
      });

      notify("Invalid salary. Previous value retained.");
      return;
    }

    setCandidates(previous =>
      previous.map(candidate =>
        candidate.id === candidateId
          ? { ...candidate, expectedSalary: amount }
          : candidate
      )
    );

    setSalaryDrafts(previous => {
      const updated = { ...previous };
      delete updated[candidateId];
      return updated;
    });

    notify("Expected salary updated.");
  }

  function toggleSelection(id) {
    setSelected(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  function selectVisible() {
    const ids = visibleCandidates.map(candidate => candidate.id);

    const allSelected =
      ids.length > 0 &&
      ids.every(id => selected.includes(id));

    setSelected(previous =>
      allSelected
        ? previous.filter(id => !ids.includes(id))
        : [...new Set([...previous, ...ids])]
    );
  }

  function bulkUpdateStage() {
    if (!selected.length) {
      notify("Select candidates first.");
      return;
    }

    if (!bulkStage) {
      notify("Choose a stage first.");
      return;
    }

    setCandidates(previous =>
      previous.map(candidate =>
        selected.includes(candidate.id)
          ? {
              ...candidate,
              jobsAssociated: candidate.jobsAssociated.map(job => ({
                ...job,
                stage: bulkStage
              }))
            }
          : candidate
      )
    );

    setSelected([]);
    setBulkStage("");
    notify("Selected candidates updated.");
  }

  function markReviewed(ids) {
    if (!ids.length) {
      notify("Select candidates first.");
      return;
    }

    setCandidates(previous =>
      previous.map(candidate =>
        ids.includes(candidate.id)
          ? { ...candidate, reviewed: true }
          : candidate
      )
    );

    setSelected(previous =>
      previous.filter(id => !ids.includes(id))
    );

    notify(`${ids.length} candidate(s) marked as reviewed.`);
  }

  function toggleExpanded(setter, id) {
    setter(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  function createAppointment(event) {
    event.preventDefault();

    if (!appointment.candidateId || !appointment.job) {
      notify("Select a candidate and job.");
      return;
    }

    if (!appointment.interviewer.trim()) {
      notify("Enter the interviewer name.");
      return;
    }

    if (appointment.date < today()) {
      notify("Choose a future date.");
      return;
    }

    const newAppointment = {
      ...appointment,
      id: Date.now(),
      candidateId: Number(appointment.candidateId)
    };

    setAppointments(previous =>
      [...previous, newAppointment].sort((a, b) =>
        `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
      )
    );

    setAppointment({
      candidateId: "",
      job: "",
      round: "Initial Screening",
      date: today(),
      time: "10:00",
      interviewer: "",
      notes: ""
    });

    setShowAppointmentForm(false);
    notify("Interview scheduled.");
  }

  function deleteAppointment(id) {
    setAppointments(previous =>
      previous.filter(item => item.id !== id)
    );

    notify("Interview removed.");
  }

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "candidates", label: "Candidates", icon: Users },
    { id: "recruitment", label: "Recruitment", icon: BriefcaseBusiness },
    { id: "schedule", label: "Schedule", icon: CalendarDays }
  ];

  // WELCOME PAGE
  if (page === "welcome") {
    return (
      <div
        className="welcome-screen"
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "30px clamp(22px, 7vw, 100px)",
          boxSizing: "border-box",
          background: "linear-gradient(120deg, #f8fbfc 0%, #edf5f6 55%, #e5f0f1 100%)",
          color: "#172b3a",
          overflow: "hidden"
        }}
      >
        <div
          className="welcome-brand"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "25px",
            fontWeight: 800,
            color: "#142f43"
          }}
        >
          <span
            className="brand-mark"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "13px",
              display: "grid",
              placeItems: "center",
              background: "#123b50",
              color: "#ffffff"
            }}
          >
            <Users size={23} />
          </span>
          HireLoom
        </div>

        <div
          className="welcome-content"
          style={{
            width: "100%",
            maxWidth: "1250px",
            margin: "auto",
            padding: "65px 0",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(320px, 0.95fr)",
            alignItems: "center",
            gap: "clamp(35px, 7vw, 100px)"
          }}
        >
          <div style={{ maxWidth: "590px" }}>
            <span
              className="eyebrow"
              style={{
                display: "inline-block",
                color: "#087f83",
                fontWeight: 800,
                letterSpacing: "2px",
                fontSize: "12px",
                marginBottom: "20px"
              }}
            >
              A CLEARER WAY TO HIRE
            </span>

            <h1
              style={{
                fontSize: "clamp(42px, 5.5vw, 70px)",
                lineHeight: 1.08,
                letterSpacing: "-2px",
                color: "#142f43",
                margin: "0 0 22px",
                fontWeight: 800
              }}
            >
              Make every candidate count.
            </h1>

            <p
              style={{
                maxWidth: "510px",
                color: "#5b6d78",
                fontSize: "18px",
                lineHeight: 1.8,
                margin: "0 0 32px"
              }}
            >
              One organised workspace to discover talent, review applications,
              manage interviews and move your hiring process forward.
            </p>

            <button
              className="btn btn-primary welcome-cta"
              onClick={() => setPage("dashboard")}
              style={{
                minHeight: "52px",
                padding: "0 25px",
                border: 0,
                borderRadius: "9px",
                background: "#087f83",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 9px 22px rgba(8, 127, 131, 0.2)"
              }}
            >
              Continue to HireLoom
              <span style={{ marginLeft: "12px" }}>→</span>
            </button>

            <div
              className="welcome-note"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "22px",
                color: "#71818b",
                fontSize: "13px"
              }}
            >
              <Check size={16} color="#087f83" />
              Includes 2,345 sample candidate records
            </div>
          </div>

          {/* Recruitment-themed welcome illustration */}
          <div
            className="welcome-preview"
            style={{
              position: "relative",
              minHeight: "390px",
              borderRadius: "24px",
              padding: "30px",
              background: "linear-gradient(145deg, #123b50, #195b68)",
              boxShadow: "0 25px 65px rgba(20, 55, 70, 0.18)",
              color: "#ffffff",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                position: "absolute",
                width: "240px",
                height: "240px",
                borderRadius: "50%",
                background: "rgba(62, 190, 177, 0.13)",
                right: "-70px",
                top: "-80px"
              }}
            />

            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "32px"
              }}
            >
              <div>
                <span style={{ fontSize: "11px", letterSpacing: "1.8px", color: "#a9d8d6" }}>
                  HIRING OVERVIEW
                </span>
                <h2 style={{ margin: "8px 0 0", fontSize: "22px" }}>
                  Your talent pipeline
                </h2>
              </div>
              <div
                style={{
                  width: "45px",
                  height: "45px",
                  borderRadius: "13px",
                  display: "grid",
                  placeItems: "center",
                  background: "rgba(255,255,255,0.13)"
                }}
              >
                <Users size={23} />
              </div>
            </div>

            <div
              style={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "13px",
                marginBottom: "17px"
              }}
            >
              {[
                ["2,345", "Candidates"],
                ["8", "Job roles"],
                ["7", "Hiring stages"],
                ["24/7", "Workspace access"]
              ].map(([value, label]) => (
                <div
                  key={label}
                  style={{
                    padding: "18px",
                    borderRadius: "13px",
                    background: "rgba(255,255,255,0.10)",
                    border: "1px solid rgba(255,255,255,0.10)"
                  }}
                >
                  <strong style={{ display: "block", fontSize: "27px" }}>
                    {value}
                  </strong>
                  <span style={{ color: "#c1d9dd", fontSize: "12px" }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                position: "relative",
                padding: "18px",
                borderRadius: "13px",
                background: "rgba(255,255,255,0.10)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "13px" }}>
                <strong style={{ fontSize: "13px" }}>Hiring progress</strong>
                <span style={{ color: "#a9d8d6", fontSize: "12px" }}>Overview</span>
              </div>

              {[
                ["Applied", "88%"],
                ["Screening", "65%"],
                ["Interview", "43%"]
              ].map(([label, width]) => (
                <div key={label} style={{ marginTop: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "6px", color: "#d5e5e8" }}>
                    <span>{label}</span>
                    <span>{width}</span>
                  </div>
                  <div style={{ height: "6px", background: "rgba(255,255,255,0.15)", borderRadius: "10px", overflow: "hidden" }}>
                    <div style={{ width, height: "100%", background: "#55c5b5", borderRadius: "10px" }} />
                  </div>
                </div>
              ))}
            </div>

            <p
              style={{
                position: "relative",
                margin: "20px 0 0",
                textAlign: "center",
                color: "#c1d9dd",
                fontSize: "12px"
              }}
            >
              Thoughtful hiring. Better connections.
            </p>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid #dce7e9",
            paddingTop: "17px",
            color: "#81919a",
            fontSize: "12px",
            textAlign: "center"
          }}
        >
          HireLoom · Candidate Management Workspace
        </div>

        <style>{`
          @media (max-width: 760px) {
            .welcome-content {
              grid-template-columns: 1fr !important;
              padding: 45px 0 !important;
            }
            .welcome-preview {
              min-height: auto !important;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand brand-button"
          onClick={() => setPage("dashboard")}
        >
          <span className="brand-mark"><Users /></span>
          HireLoom
        </button>

        <p className="side-label">WORKSPACE</p>

        <nav className="side-nav">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? "active" : ""}`}
                onClick={() => setPage(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">HR</div>
          <div>
            <strong>HR Manager</strong>
            <span>Demo administrator</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="page-header">
          <div>
            <span className="eyebrow">RECRUITMENT WORKSPACE</span>
            <h1>
              {page === "dashboard" && "Dashboard"}
              {page === "candidates" && "Candidate Management"}
              {page === "recruitment" && "Recruitment Overview"}
              {page === "schedule" && "Interview Schedule"}
            </h1>
            <p>
              {page === "dashboard" && "A quick view of your candidate pipeline."}
              {page === "candidates" && "Search, filter, review and update candidates."}
              {page === "recruitment" && "Track applications across different job roles."}
              {page === "schedule" && "Plan and manage candidate interviews."}
            </p>
          </div>

          <div className="header-user">
            <div className="user-avatar">HR</div>
            <div><strong>HR Manager</strong><span>Administrator</span></div>
          </div>
        </header>

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <section className="page-stack">
            <div className="welcome-banner">
              <div>
                <span className="eyebrow">YOUR HIRING WORKSPACE</span>
                <h2>Good hiring starts with a clear picture.</h2>
                <p>
                  Review your candidate pipeline and keep applications
                  moving forward.
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setCandidateView("filter");
                    setPage("candidates");
                  }}
                >
                  Manage Candidates
                </button>
              </div>
              <Users size={55} />
            </div>

            <div className="stats-grid">
              <Stat label="Total Candidates" value={candidates.length} />
              <Stat label="Total Job Applications" value={totalApplications} />
              <Stat label="Pending Review" value={pendingCount} />
              <Stat label="Reviewed" value={reviewedCount} />
            </div>

            <section className="panel">
              <div className="section-heading">
                <div>
                  <h2>Application pipeline</h2>
                  <p>Job applications at each recruitment stage</p>
                </div>
                <button
                  className="text-btn"
                  onClick={() => setPage("recruitment")}
                >
                  View recruitment
                </button>
              </div>

              {STAGES.map(stage => {
                const count = candidates.reduce(
                  (total, candidate) =>
                    total + candidate.jobsAssociated.filter(
                      job => job.stage === stage
                    ).length,
                  0
                );

                return (
                  <div className="stage-row" key={stage}>
                    <span>{stage}</span>
                    <div className="stage-track">
                      <i style={{
                        width: `${totalApplications ? count / totalApplications * 100 : 0}%`
                      }} />
                    </div>
                    <strong>{count}</strong>
                  </div>
                );
              })}
            </section>
          </section>
        )}

        {/* CANDIDATES */}
        {page === "candidates" && (
          <section className="page-stack">
            <div className="view-switch">
              <div>
                <button
                  className={`btn ${candidateView === "filter" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setCandidateView("filter")}
                >
                  <Filter size={16} /> Filter View
                </button>

                <button
                  className={`btn ${candidateView === "table" ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setCandidateView("table")}
                >
                  <Users size={16} /> Data Table View
                </button>
              </div>

              {candidateView === "table" && (
                <div className="search-field">
                  <Search size={17} />
                  <input
                    placeholder="Search candidates..."
                    value={search}
                    onChange={event => {
                      setSearch(event.target.value);
                      setPageNumber(1);
                    }}
                  />
                </div>
              )}
            </div>

            {/* FILTER VIEW */}
            {candidateView === "filter" && (
              <section className="panel filter-panel">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">REFINE RESULTS</span>
                    <h2>Advanced Filters</h2>
                    <p>Combine multiple criteria to find matching candidates.</p>
                  </div>

                  <span className="filter-count">
                    {draftFilterCount} selected
                  </span>
                </div>

                <div className="filter-grid">
                  <Field label="Job">
                    <select
                      value={draftFilters.job}
                      onChange={e => setDraftFilters(p => ({
                        ...p, job: e.target.value
                      }))}
                    >
                      <option value="">All Jobs</option>
                      {JOBS.map(job => <option key={job}>{job}</option>)}
                    </select>
                  </Field>

                  <Field label="Current Stage">
                    <select
                      value={draftFilters.stage}
                      onChange={e => setDraftFilters(p => ({
                        ...p, stage: e.target.value
                      }))}
                    >
                      <option value="">All Stages</option>
                      {STAGES.map(stage => <option key={stage}>{stage}</option>)}
                    </select>
                  </Field>

                  <Field label="Current Company">
                    <select
                      value={draftFilters.company}
                      onChange={e => setDraftFilters(p => ({
                        ...p, company: e.target.value
                      }))}
                    >
                      <option value="">All Companies</option>
                      {COMPANIES.map(company => (
                        <option key={company}>{company}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Minimum Expected Salary (₹)">
                    <input
                      type="number"
                      min="0"
                      placeholder="Minimum salary"
                      value={draftFilters.minSalary}
                      onChange={e => setDraftFilters(p => ({
                        ...p, minSalary: e.target.value
                      }))}
                    />
                  </Field>

                  <Field label="Maximum Expected Salary (₹)">
                    <input
                      type="number"
                      min="0"
                      placeholder="Maximum salary"
                      value={draftFilters.maxSalary}
                      onChange={e => setDraftFilters(p => ({
                        ...p, maxSalary: e.target.value
                      }))}
                    />
                  </Field>
                </div>

                {filterError && <p className="error-text">{filterError}</p>}

                <div className="filter-actions">
                  <button className="btn btn-outline" onClick={resetFilters}>
                    <RotateCcw size={15} /> Reset
                  </button>
                  <button className="btn btn-primary" onClick={applyFilters}>
                    <Search size={15} /> Done / Search
                  </button>
                </div>
              </section>
            )}

            {/* DATA TABLE VIEW */}
            {candidateView === "table" && (
              <section className="panel table-panel">
                <div className="section-heading table-heading">
                  <div>
                    <h2>Candidate Results</h2>
                    <p>
                      {filteredCandidates.length.toLocaleString("en-IN")} matching candidate(s)
                      {activeFilterCount > 0 &&
                        ` · ${activeFilterCount} filters active`}
                    </p>
                  </div>

                  <div className="sort-control">
                    <label>Sort by</label>
                    <select
                      value={sortBy}
                      onChange={e => {
                        setSortBy(e.target.value);
                        setPageNumber(1);
                      }}
                    >
                      <option value="name">Name</option>
                      <option value="date">Applied Date</option>
                      <option value="salary">Expected Salary</option>
                    </select>

                    <button
                      className="icon-btn"
                      onClick={() => setSortDirection(p =>
                        p === "asc" ? "desc" : "asc"
                      )}
                      aria-label="Change sort direction"
                    >
                      {sortDirection === "asc"
                        ? <ChevronUp size={16} />
                        : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <div className="active-filters">
                    <strong>Applied filters:</strong>
                    {Object.entries(filters)
                      .filter(([, value]) => value !== "")
                      .map(([key, value]) => (
                        <span key={key}>{key}: {value}</span>
                      ))}
                    <button
                      className="text-btn"
                      onClick={() => {
                        resetFilters();
                        setCandidateView("filter");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}

                {selected.length > 0 && (
                  <div className="bulk-bar">
                    <strong>{selected.length} selected</strong>

                    <select
                      value={bulkStage}
                      onChange={e => setBulkStage(e.target.value)}
                    >
                      <option value="">Choose new stage</option>
                      {STAGES.map(stage => (
                        <option key={stage}>{stage}</option>
                      ))}
                    </select>

                    <button className="btn btn-primary" onClick={bulkUpdateStage}>
                      Change Stage
                    </button>

                    <button
                      className="btn btn-outline"
                      onClick={() => markReviewed(selected)}
                    >
                      Mark Reviewed
                    </button>

                    <button
                      className="text-btn"
                      onClick={() => setSelected([])}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <div className="table-wrap">
                  <table className="candidate-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            checked={
                              visibleCandidates.length > 0 &&
                              visibleCandidates.every(c => selected.includes(c.id))
                            }
                            onChange={selectVisible}
                            aria-label="Select visible candidates"
                          />
                        </th>
                        <th>Candidate</th>
                        <th>Mobile</th>
                        <th>Jobs / Stage</th>
                        <th>Company</th>
                        <th>Education</th>
                        <th>Applied Date</th>
                        <th>Expected Salary</th>
                        <th>Review Status</th>
                        <th>Profile</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleCandidates.map(candidate => {
                        const jobsOpen = expandedJobs.includes(candidate.id);
                        const educationOpen = expandedEducation.includes(candidate.id);

                        const orderedJobs = getOrderedJobs(
                          candidate.jobsAssociated,
                          filters
                        );

                        const displayedJobs = jobsOpen
                          ? orderedJobs
                          : orderedJobs.slice(0, 1);

                        return (
                          <tr key={candidate.id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={selected.includes(candidate.id)}
                                onChange={() => toggleSelection(candidate.id)}
                                aria-label={`Select ${candidate.name}`}
                              />
                            </td>

                            <td>
                              <button
                                className="candidate-link"
                                onClick={() => setProfileId(candidate.id)}
                              >
                                <strong>{candidate.name}</strong>
                                <span>{candidate.email}</span>
                              </button>
                            </td>

                            <td>{candidate.mobile}</td>

                            <td>
                              <div className="multi-list">
                                {displayedJobs.map(job => (
                                  <div className="job-entry" key={job.id}>
                                    <strong>{job.title}</strong>
                                    <select
                                      value={job.stage}
                                      onChange={e => updateStage(
                                        candidate.id,
                                        job.id,
                                        e.target.value
                                      )}
                                      aria-label={`Stage for ${job.title}`}
                                    >
                                      {STAGES.map(stage => (
                                        <option key={stage}>{stage}</option>
                                      ))}
                                    </select>
                                  </div>
                                ))}

                                {orderedJobs.length > 1 && (
                                  <button
                                    className="text-btn"
                                    onClick={() => toggleExpanded(
                                      setExpandedJobs,
                                      candidate.id
                                    )}
                                  >
                                    {jobsOpen
                                      ? "View Less"
                                      : `View More (+${orderedJobs.length - 1})`}
                                  </button>
                                )}
                              </div>
                            </td>

                            <td>{candidate.currentCompany}</td>

                            <td>
                              <div className="multi-list">
                                {(educationOpen
                                  ? candidate.education
                                  : candidate.education.slice(0, 1)
                                ).map((education, index) => (
                                  <div className="education-entry" key={index}>
                                    <strong>{education.degree}</strong>
                                    <span>{education.college}</span>
                                  </div>
                                ))}

                                {candidate.education.length > 1 && (
                                  <button
                                    className="text-btn"
                                    onClick={() => toggleExpanded(
                                      setExpandedEducation,
                                      candidate.id
                                    )}
                                  >
                                    {educationOpen ? "View Less" : "View More"}
                                  </button>
                                )}
                              </div>
                            </td>

                            <td>{dateLabel(candidate.appliedDate)}</td>

                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                                <span style={{ color: "#64748b" }}>₹</span>
                                <input
                                  className="salary-edit"
                                  type="number"
                                  min="0"
                                  value={
                                    salaryDrafts[candidate.id] !== undefined
                                      ? salaryDrafts[candidate.id]
                                      : candidate.expectedSalary
                                  }
                                  onChange={e => setSalaryDrafts(p => ({
                                    ...p,
                                    [candidate.id]: e.target.value
                                  }))}
                                  onBlur={() => saveSalary(candidate.id)}
                                  onKeyDown={e => {
                                    if (e.key === "Enter") {
                                      e.currentTarget.blur();
                                    }
                                  }}
                                  aria-label={`Expected salary for ${candidate.name}`}
                                />
                              </div>
                              <span style={{ fontSize: "11px", color: "#64748b" }}>
                                {money(candidate.expectedSalary)}
                              </span>
                            </td>

                            <td>
                              <button
                                className={`review-toggle ${candidate.reviewed ? "done" : ""}`}
                                onClick={() => markReviewed([candidate.id])}
                              >
                                {candidate.reviewed
                                  ? "Reviewed"
                                  : "Mark Reviewed"}
                              </button>
                            </td>

                            <td>
                              <button
                                className="icon-btn"
                                onClick={() => setProfileId(candidate.id)}
                                aria-label={`View ${candidate.name}`}
                              >
                                <Eye size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {visibleCandidates.length === 0 && (
                    <div className="empty-state">
                      <Search size={30} />
                      <h3>No candidates found</h3>
                      <p>Try changing your search or filter criteria.</p>
                      <button
                        className="btn btn-outline"
                        onClick={() => {
                          resetFilters();
                          setCandidateView("filter");
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
                  )}
                </div>

                <div className="table-footer">
                  <span>
                    Showing {from.toLocaleString("en-IN")} to {to.toLocaleString("en-IN")} of{" "}
                    {filteredCandidates.length.toLocaleString("en-IN")} candidates
                    {" · "}
                    {selected.length.toLocaleString("en-IN")} selected
                  </span>

                  <div className="pagination">
                    <label>
                      Rows
                      <select
                        value={pageSize}
                        onChange={e => {
                          setPageSize(Number(e.target.value));
                          setPageNumber(1);
                        }}
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                      </select>
                    </label>

                    <button
                      disabled={safePage <= 1}
                      onClick={() => setPageNumber(p => Math.max(1, p - 1))}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <span>Page {safePage} of {totalPages}</span>

                    <button
                      disabled={safePage >= totalPages}
                      onClick={() => setPageNumber(p => Math.min(totalPages, p + 1))}
                      aria-label="Next page"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </section>
            )}
          </section>
        )}

        {/* RECRUITMENT */}
        {page === "recruitment" && (
          <section className="page-stack">
            <div className="panel">
              <h2>Job-wise recruitment progress</h2>
              <p className="muted">
                Counts are calculated from candidate job associations.
              </p>
            </div>

            <div className="job-grid">
              {JOBS.map(job => {
                const applications = candidates.flatMap(candidate =>
                  candidate.jobsAssociated
                    .filter(item => item.title === job)
                    .map(item => ({ ...item, candidate }))
                );

                return (
                  <article className="job-card" key={job}>
                    <span className="job-icon">
                      <BriefcaseBusiness />
                    </span>

                    <h3>{job}</h3>

                    <strong className="job-total">
                      {applications.length.toLocaleString("en-IN")}
                    </strong>
                    <span className="muted">Applications</span>

                    <div className="job-stage-list">
                      {STAGES.map(stage => (
                        <div key={stage}>
                          <span>{stage}</span>
                          <strong>
                            {applications.filter(
                              item => item.stage === stage
                            ).length}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <button
                      className="btn btn-outline btn-full"
                      onClick={() => {
                        setDraftFilters({ ...EMPTY_FILTERS, job });
                        setFilters({ ...EMPTY_FILTERS, job });
                        setSearch("");
                        setPageNumber(1);
                        setSelected([]);
                        setExpandedJobs([]);
                        setCandidateView("table");
                        setPage("candidates");
                      }}
                    >
                      View Candidates
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SCHEDULE */}
        {page === "schedule" && (
          <section className="page-stack">
            <div className="section-heading">
              <div>
                <h2>Interview Schedule</h2>
                <p>Create and manage interview appointments.</p>
              </div>

              <button
                className="btn btn-primary"
                onClick={() => setShowAppointmentForm(!showAppointmentForm)}
              >
                <Plus size={16} /> Schedule Interview
              </button>
            </div>

            {showAppointmentForm && (
              <form className="panel" onSubmit={createAppointment}>
                <h2>New Interview</h2>

                <div className="filter-grid">
                  <Field label="Candidate">
                    <select
                      required
                      value={appointment.candidateId}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        candidateId: e.target.value,
                        job: ""
                      }))}
                    >
                      <option value="">Select candidate</option>
                      {candidates.map(candidate => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name} — {candidate.email}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Job">
                    <select
                      required
                      value={appointment.job}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        job: e.target.value
                      }))}
                    >
                      <option value="">Select job</option>
                      {candidates.find(
                        c => c.id === Number(appointment.candidateId)
                      )?.jobsAssociated.map(job => (
                        <option key={job.id}>{job.title}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Interview Round">
                    <select
                      value={appointment.round}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        round: e.target.value
                      }))}
                    >
                      <option>Initial Screening</option>
                      <option>Technical Interview</option>
                      <option>HR Interview</option>
                      <option>Final Discussion</option>
                    </select>
                  </Field>

                  <Field label="Interview Date">
                    <input
                      type="date"
                      min={today()}
                      required
                      value={appointment.date}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        date: e.target.value
                      }))}
                    />
                  </Field>

                  <Field label="Interview Time">
                    <input
                      type="time"
                      required
                      value={appointment.time}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        time: e.target.value
                      }))}
                    />
                  </Field>

                  <Field label="Interviewer">
                    <input
                      required
                      value={appointment.interviewer}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        interviewer: e.target.value
                      }))}
                      placeholder="Interviewer name"
                    />
                  </Field>

                  <Field label="Notes">
                    <input
                      value={appointment.notes}
                      onChange={e => setAppointment(p => ({
                        ...p,
                        notes: e.target.value
                      }))}
                      placeholder="Optional notes"
                    />
                  </Field>
                </div>

                <div className="filter-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowAppointmentForm(false)}
                  >
                    Cancel
                  </button>

                  <button className="btn btn-primary" type="submit">
                    Save Interview
                  </button>
                </div>
              </form>
            )}

            <section className="panel">
              <h2>Scheduled Interviews</h2>

              {appointments.length === 0 ? (
                <p className="empty-state">No interviews scheduled yet.</p>
              ) : (
                appointments.map(item => {
                  const candidate = candidates.find(
                    c => c.id === item.candidateId
                  );

                  return (
                    <article className="schedule-card" key={item.id}>
                      <div>
                        <h3>{item.round}</h3>
                        <p>{candidate?.name} — {item.job}</p>
                        <p>{dateLabel(item.date)} · {item.time}</p>
                        <p>Interviewer: {item.interviewer}</p>
                        {item.notes && <p>{item.notes}</p>}
                      </div>

                      <button
                        className="icon-btn"
                        onClick={() => deleteAppointment(item.id)}
                        aria-label="Cancel interview"
                      >
                        <X size={17} />
                      </button>
                    </article>
                  );
                })
              )}
            </section>
          </section>
        )}
      </main>

      {/* CANDIDATE PROFILE */}
      {selectedCandidate && (
        <div
          className="modal-backdrop"
          onClick={() => setProfileId(null)}
        >
          <section
            className="profile-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCandidate.name} candidate profile`}
            onClick={e => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setProfileId(null)}
              aria-label="Close candidate profile"
            >
              <X />
            </button>

            <h2>{selectedCandidate.name}</h2>
            <p><Mail size={15} /> {selectedCandidate.email}</p>
            <p><Phone size={15} /> {selectedCandidate.mobile}</p>
            <p>Company: {selectedCandidate.currentCompany}</p>
            <p>Applied: {dateLabel(selectedCandidate.appliedDate)}</p>
            <p>Expected Salary: {money(selectedCandidate.expectedSalary)}</p>
            <p>
              Review Status: {selectedCandidate.reviewed
                ? "Reviewed"
                : "Pending Review"}
            </p>

            <h3>Associated Jobs</h3>
            {getOrderedJobs(selectedCandidate.jobsAssociated, filters).map(job => (
              <div className="profile-job" key={job.id}>
                <strong>{job.title}</strong>
                <select
                  value={job.stage}
                  onChange={e => updateStage(
                    selectedCandidate.id,
                    job.id,
                    e.target.value
                  )}
                >
                  {STAGES.map(stage => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </div>
            ))}

            <h3>Education</h3>
            {selectedCandidate.education.map((education, index) => (
              <p key={index}>
                {education.degree} — {education.college}
              </p>
            ))}

            <div className="filter-actions">
              <button
                className="btn btn-outline"
                onClick={() => markReviewed([selectedCandidate.id])}
              >
                Mark Reviewed
              </button>

              <button
                className="btn btn-primary"
                onClick={() => {
                  setAppointment(p => ({
                    ...p,
                    candidateId: String(selectedCandidate.id)
                  }));
                  setProfileId(null);
                  setPage("schedule");
                  setShowAppointmentForm(true);
                }}
              >
                Schedule Interview
              </button>
            </div>
          </section>
        </div>
      )}

      {message && <div className="toast">{message}</div>}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong>{value.toLocaleString("en-IN")}</strong>
    </article>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
