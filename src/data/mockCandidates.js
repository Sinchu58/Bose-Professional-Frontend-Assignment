export const JOBS = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Software Engineer",
  "UI/UX Designer",
  "Data Analyst",
  "QA Engineer"
];

export const STAGES = [
  "Applied",
  "Screening",
  "Shortlisted",
  "Interview",
  "Technical Round",
  "Selected",
  "Rejected"
];

export const STAGE_ORDER = STAGES.reduce((acc, stage, idx) => {
  acc[stage] = idx;
  return acc;
}, {});

export const COMPANIES = [
  "Accenture",
  "Infosys",
  "Deloitte",
  "Amazon",
  "Google",
  "Microsoft",
  "TCS",
  "Wipro",
  "IBM",
  "Capgemini",
  "Zoho",
  "Flipkart"
];

const FIRST_NAMES = [
  "Aarav", "Ananya", "Rahul", "Priya", "Rohan",
  "Sneha", "Arjun", "Meera", "Karan", "Diya",
  "Vikram", "Isha", "Aditya", "Neha", "Varun",
  "Siddharth", "Kavya", "Nikhil", "Pooja", "Manish",
  "Tanvi", "Pranav", "Shreya", "Gaurav", "Rhea"
];

const LAST_NAMES = [
  "Sharma", "Patel", "Reddy", "Kumar", "Singh",
  "Shetty", "Rao", "Mehta", "Das", "Nair",
  "Iyer", "Verma", "Joshi", "Kulkarni", "Bhat",
  "Menon", "Gupta", "Bose"
];

const COLLEGES = [
  "National Institute of Technology Karnataka",
  "RV College of Engineering",
  "BMS College of Engineering",
  "VIT Vellore",
  "PES University",
  "Manipal Institute of Technology",
  "PSG College of Technology",
  "Mangalore Institute of Technology"
];

const LOCATIONS = [
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Mumbai",
  "Gurugram",
  "Kochi"
];

export const EMPTY_FILTERS = {
  job: "",
  stage: "",
  company: "",
  minSalary: "",
  maxSalary: "",
  reviewStatus: "",
  dateFrom: "",
  dateTo: ""
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export const formatDateLabel = (value) => {
  if (!value) return "—";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

export const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

/**
 * Generates 2,500 deterministic candidate records for front-end ATS state.
 */
export function createCandidates(count = 2500) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    const first = FIRST_NAMES[index % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
    const name = `${first} ${last}`;

    // Between 1 and 5 associated jobs (distributed so multi-job "View More" is common).
    const jobCount = 1 + ((index * 3 + 1) % 5);
    const jobsAssociated = Array.from({ length: jobCount }, (_, jobIndex) => ({
      id: `${id}-job-${jobIndex}`,
      title: JOBS[(index + jobIndex * 2) % JOBS.length],
      stage: STAGES[(index * 2 + jobIndex * 3) % STAGES.length]
    }));

    // Dates distributed across 2025 and 2026.
    const year = 2025 + Math.floor((index % 24) / 12);
    const month = String((index % 12) + 1).padStart(2, "0");
    const day = String(((index * 7) % 28) + 1).padStart(2, "0");

    const college = COLLEGES[index % COLLEGES.length];
    const education = [
      {
        degree: index % 4 === 0 ? "M.Tech Computer Science" : "B.E. / B.Tech Computer Science",
        college,
        year: String(2019 + (index % 6))
      },
      {
        degree: "12th Standard (PCMC)",
        college: "National Public Senior Secondary School",
        year: String(2015 + (index % 6))
      },
      {
        degree: "10th Standard (CBSE)",
        college: "St. Xavier's High School",
        year: String(2013 + (index % 6))
      }
    ];

    if (index % 3 === 0) {
      education.push({
        degree: "Full-Stack Cloud Specialization",
        college: "Coursera / University Partner",
        year: String(2023 + (index % 3))
      });
    }

    if (index % 7 === 0) {
      education.push({
        degree: "Frontend Performance & Accessibility",
        college: "W3C / Frontend Masters",
        year: "2025"
      });
    }

    return {
      id,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${id}@example.com`,
      mobile: `+91 9${String(100000000 + ((id * 7919) % 899999999)).slice(0, 9)}`,
      jobsAssociated,
      currentCompany: COMPANIES[(index * 5) % COMPANIES.length],
      location: LOCATIONS[(index * 3) % LOCATIONS.length],
      experienceYears: (index % 8) + 1,
      education,
      appliedDate: `${year}-${month}-${day}`,
      expectedSalary: 350000 + ((index * 1847) % 1850000),
      reviewed: index % 3 === 0,
      shortlisted: false
    };
  });
}

/**
 * Orders a candidate's jobs so the job matching active filters appears first.
 */
export function getOrderedJobs(jobs, filters) {
  if (!filters.job && !filters.stage) return jobs;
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

/**
 * Shared pure predicate for both live filter preview and data table filtering.
 * Enforces that job + stage filters match the SAME job association on a candidate.
 */
export function matchesCandidateFilters(candidate, filters, searchQuery = "") {
  const query = searchQuery.trim().toLowerCase();

  if (query) {
    const haystack = [
      candidate.name,
      candidate.email,
      candidate.mobile,
      candidate.currentCompany,
      candidate.location,
      ...candidate.jobsAssociated.map((j) => `${j.title} ${j.stage}`),
      ...candidate.education.map((e) => `${e.degree} ${e.college}`)
    ];
    const searchMatch = haystack.some((val) =>
      String(val).toLowerCase().includes(query)
    );
    if (!searchMatch) return false;
  }

  // Edge case: job and stage must belong to the same associated job entry.
  if (filters.job || filters.stage) {
    const jobStageMatch = candidate.jobsAssociated.some(
      (job) =>
        (!filters.job || job.title === filters.job) &&
        (!filters.stage || job.stage === filters.stage)
    );
    if (!jobStageMatch) return false;
  }

  if (filters.company && candidate.currentCompany !== filters.company) {
    return false;
  }

  if (filters.reviewStatus === "reviewed" && !candidate.reviewed) {
    return false;
  }

  if (filters.reviewStatus === "pending" && candidate.reviewed) {
    return false;
  }

  if (filters.minSalary !== "" && candidate.expectedSalary < Number(filters.minSalary)) {
    return false;
  }

  if (filters.maxSalary !== "" && candidate.expectedSalary > Number(filters.maxSalary)) {
    return false;
  }

  if (filters.dateFrom && candidate.appliedDate < filters.dateFrom) {
    return false;
  }

  if (filters.dateTo && candidate.appliedDate > filters.dateTo) {
    return false;
  }

  return true;
}

export function validateFilterRange(draft) {
  if (
    draft.minSalary !== "" &&
    draft.maxSalary !== "" &&
    Number(draft.minSalary) > Number(draft.maxSalary)
  ) {
    return "Minimum expected salary cannot be greater than maximum expected salary.";
  }
  if (
    (draft.minSalary !== "" && Number(draft.minSalary) < 0) ||
    (draft.maxSalary !== "" && Number(draft.maxSalary) < 0)
  ) {
    return "Salary values cannot be negative.";
  }
  if (draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) {
    return "Applied 'From' date cannot be after 'To' date.";
  }
  return "";
}

export function getActiveFilterChips(filters) {
  const chips = [];
  if (filters.job) chips.push({ key: "job", label: "Job", value: filters.job });
  if (filters.stage) chips.push({ key: "stage", label: "Stage", value: filters.stage });
  if (filters.company) chips.push({ key: "company", label: "Company", value: filters.company });
  if (filters.reviewStatus) {
    chips.push({
      key: "reviewStatus",
      label: "Status",
      value: filters.reviewStatus === "reviewed" ? "Reviewed" : "Awaiting Review"
    });
  }
  if (filters.minSalary !== "") {
    chips.push({ key: "minSalary", label: "Min Salary", value: formatINR(filters.minSalary) });
  }
  if (filters.maxSalary !== "") {
    chips.push({ key: "maxSalary", label: "Max Salary", value: formatINR(filters.maxSalary) });
  }
  if (filters.dateFrom) chips.push({ key: "dateFrom", label: "From", value: formatDateLabel(filters.dateFrom) });
  if (filters.dateTo) chips.push({ key: "dateTo", label: "To", value: formatDateLabel(filters.dateTo) });
  return chips;
}
