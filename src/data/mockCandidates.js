export const TOTAL_MOCK_CANDIDATES = 2500;

export const JOB_CATALOG = [
  { jobId: "JOB-101", jobTitle: "Frontend Developer" },
  { jobId: "JOB-102", jobTitle: "Backend Developer" },
  { jobId: "JOB-103", jobTitle: "Full Stack Developer" },
  { jobId: "JOB-104", jobTitle: "Java Software Engineer" },
  { jobId: "JOB-105", jobTitle: "Senior Software Engineer" },
  { jobId: "JOB-106", jobTitle: "UI/UX Designer" },
  { jobId: "JOB-107", jobTitle: "Data Analyst" },
  { jobId: "JOB-108", jobTitle: "QA Automation Engineer" },
  { jobId: "JOB-109", jobTitle: "DevOps Engineer" },
  { jobId: "JOB-110", jobTitle: "Product Manager" },
];

export const JOBS = JOB_CATALOG.map((job) => job.jobTitle);

export const APPLICATION_STAGES = [
  "Applied",
  "Screening",
  "Shortlisted",
  "Interview",
  "Technical Round",
  "Offer",
  "Hired",
  "Rejected",
];

export const COMPANY_NAMES = [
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
  "Flipkart",
  "Atlassian",
  "Razorpay",
  "Freshworks",
];

const FIRST_NAMES = [
  "Aarav", "Ananya", "Rahul", "Priya", "Rohan", "Sneha", "Arjun", "Meera",
  "Karan", "Diya", "Vikram", "Isha", "Aditya", "Neha", "Varun", "Kavya",
  "Siddharth", "Pooja", "Nikhil", "Shreya", "Pranav", "Ritika", "Harsh",
  "Tanvi", "Abhishek", "Divya", "Manish", "Nandini", "Saurabh", "Aishwarya",
  "Gaurav", "Simran", "Dev", "Roshni", "Akash", "Pallavi", "Yash", "Sanya",
  "Nitin", "Swati",
];

const LAST_NAMES = [
  "Sharma", "Patel", "Reddy", "Kumar", "Singh", "Shetty", "Rao", "Mehta",
  "Das", "Nair", "Iyer", "Verma", "Joshi", "Kulkarni", "Menon", "Bhat",
  "Gupta", "Agarwal", "Choudhary", "Pillai", "Deshmukh", "Banerjee", "Kapoor", "Bose",
];

const EMAIL_DOMAINS = [
  "mail.example.org",
  "inbox.example.net",
  "career.example.com",
  "work.example.org",
];

const LOCATIONS = [
  "Bengaluru",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Mumbai",
  "Gurugram",
  "Kochi",
  "Noida",
];

const PRIMARY_QUALIFICATIONS = [
  { qualification: "B.Tech Computer Science", institution: "National Institute of Technology, Surathkal" },
  { qualification: "B.E. Information Science", institution: "RV College of Engineering" },
  { qualification: "B.Tech Electronics & Communication", institution: "Vellore Institute of Technology" },
  { qualification: "B.E. Computer Engineering", institution: "Pune Institute of Computer Technology" },
  { qualification: "M.Tech Software Systems", institution: "Birla Institute of Technology & Science" },
  { qualification: "MCA (Computer Applications)", institution: "Anna University" },
  { qualification: "B.Sc. Computer Science", institution: "Christ University" },
  { qualification: "MBA Technology Management", institution: "Mumbai School of Management" },
];

const SECONDARY_QUALIFICATIONS = [
  { qualification: "Higher Secondary (12th Grade)", institution: "Central Public Academy" },
  { qualification: "Senior Secondary (12th Science)", institution: "National Model School" },
  { qualification: "Pre-University Certificate", institution: "St. Joseph's Pre-University College" },
];

const EXTRA_CERTIFICATIONS = [
  { qualification: "Secondary School (10th Grade)", institution: "City High School" },
  { qualification: "Cloud Architecture Diploma", institution: "Institute of Cloud Engineering" },
  { qualification: "Full Stack Web Specialization", institution: "Open Tech Academy" },
  { qualification: "Data Structures & Algorithms Fellowship", institution: "Software Craft Institute" },
];

/**
 * Deterministic Mulberry32 PRNG so synthetic dataset stays consistent across reloads.
 */
function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Generates 2,500 deterministic candidate records with realistic variations
 * and edge cases (missing optional fields, empty job lists, long lists, special chars).
 */
export function generateMockCandidates(count = TOTAL_MOCK_CANDIDATES) {
  const rng = createSeededRng(20261216);

  return Array.from({ length: count }, (_, index) => {
    const serial = index + 1;
    const id = `CAND-${String(serial).padStart(4, "0")}`;

    let firstName = FIRST_NAMES[(index + Math.floor(rng() * 7)) % FIRST_NAMES.length];
    let lastName = LAST_NAMES[(Math.floor(index / 4) + Math.floor(rng() * 5)) % LAST_NAMES.length];

    // Intentional edge cases: long names and special characters
    if (index === 3) {
      firstName = "Venkatanarasimha";
      lastName = "Subramanian-Krishnamurthy";
    } else if (index === 8) {
      firstName = "Aishwarya-Lakshmi";
      lastName = "Chandrasekaran";
    } else if (index === 14) {
      firstName = "Neil";
      lastName = "D'Souza";
    }

    const name = `${firstName} ${lastName}`;
    const slug = `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z.]/g, "");
    const emailDomain =
      index === 3 || index === 8
        ? "senior-product-engineering.careers.example.org"
        : pickRandom(rng, EMAIL_DOMAINS);
    const email = `${slug}.${serial}@${emailDomain}`;

    // Leave mobileNumber missing on ~3% of records
    const hasMobile = index % 37 !== 0;
    const mobilePrefix = ["98", "99", "97", "96", "94", "91", "88", "80"][Math.floor(rng() * 8)];
    const mobileNumber = hasMobile
      ? `+91 ${mobilePrefix}${String(100 + Math.floor(rng() * 899))} ${String(10000 + Math.floor(rng() * 89999))}`
      : "";

    // Leave currentCompany missing on ~4% of records
    const currentCompany = index % 29 === 0 ? "" : pickRandom(rng, COMPANY_NAMES);
    const location = pickRandom(rng, LOCATIONS);
    const experienceYears = currentCompany ? 1 + (index % 11) : 0;

    // Edge case: ~1.5% have no associated jobs yet; ~3% have 5-7 jobs
    const hasNoJobs = index > 10 && index % 67 === 0;
    const isLongJobsCase = !hasNoJobs && (index === 2 || index % 61 === 0);
    const jobCount = hasNoJobs
      ? 0
      : isLongJobsCase
        ? 5 + Math.floor(rng() * 3)
        : 1 + Math.floor(rng() * 3);

    const usedJobs = new Set();
    const jobsAssociated = [];
    for (let j = 0; j < jobCount; j += 1) {
      let catalogIdx = (index + j * 3 + Math.floor(rng() * JOB_CATALOG.length)) % JOB_CATALOG.length;
      while (usedJobs.has(catalogIdx)) {
        catalogIdx = (catalogIdx + 1) % JOB_CATALOG.length;
      }
      usedJobs.add(catalogIdx);

      const stageRoll = rng();
      let currentStage;
      if (stageRoll < 0.22) currentStage = "Applied";
      else if (stageRoll < 0.42) currentStage = "Screening";
      else if (stageRoll < 0.58) currentStage = "Shortlisted";
      else if (stageRoll < 0.74) currentStage = "Interview";
      else if (stageRoll < 0.85) currentStage = "Technical Round";
      else if (stageRoll < 0.91) currentStage = "Offer";
      else if (stageRoll < 0.95) currentStage = "Hired";
      else currentStage = "Rejected";

      const jobInfo = JOB_CATALOG[catalogIdx];
      jobsAssociated.push({
        jobId: jobInfo.jobId,
        jobTitle: jobInfo.jobTitle,
        currentStage,
      });
    }

    // Education list (2 items normally; 4-6 items for long-list edge cases)
    const gradYear = 2016 + (index % 10);
    const primaryEdu = pickRandom(rng, PRIMARY_QUALIFICATIONS);
    const secondaryEdu = pickRandom(rng, SECONDARY_QUALIFICATIONS);

    const education = [
      {
        qualification: primaryEdu.qualification,
        institution: primaryEdu.institution,
        graduationYear: index % 43 === 0 ? null : gradYear,
      },
      {
        qualification: secondaryEdu.qualification,
        institution: secondaryEdu.institution,
        graduationYear: gradYear - 4,
      },
    ];

    if (index % 5 === 0 || index === 1 || index % 53 === 0) {
      education.push({
        qualification: EXTRA_CERTIFICATIONS[0].qualification,
        institution: EXTRA_CERTIFICATIONS[0].institution,
        graduationYear: gradYear - 6,
      });
    }

    if (index === 1 || index % 53 === 0) {
      for (let k = 1; k < EXTRA_CERTIFICATIONS.length; k += 1) {
        education.push({
          qualification: EXTRA_CERTIFICATIONS[k].qualification,
          institution: EXTRA_CERTIFICATIONS[k].institution,
          graduationYear: gradYear + 1,
        });
      }
    }

    // Dates distributed across 2025-2026 (with rare missing date edge case)
    const dayOffset = Math.floor(rng() * 680);
    const dateObj = new Date(Date.UTC(2025, 0, 1 + dayOffset));
    const appliedDate = index === 101 ? "" : dateObj.toISOString().slice(0, 10);

    // Annual expected salary in INR (450,000 to 2,850,000 in 25,000 increments; rare missing salary edge case)
    const expectedSalary =
      index === 103 ? null : 450000 + Math.floor(rng() * 97) * 25000;

    return {
      id,
      numericId: serial,
      name,
      email,
      mobileNumber,
      jobsAssociated,
      currentCompany,
      location,
      experienceYears,
      education,
      appliedDate,
      expectedSalary,
      reviewed: rng() < 0.25,
    };
  });
}
