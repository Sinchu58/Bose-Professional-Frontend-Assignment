import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  JOB_CATALOG,
  TOTAL_MOCK_CANDIDATES,
  generateMockCandidates,
} from "../src/data/mockCandidates.js";
import {
  createFilterCondition,
  filterCandidates,
  getOrderedJobs,
  paginateItems,
  sortCandidates,
  validateFilterConditions,
} from "../src/utils/candidateUtils.js";

/**
 * Independent hand-crafted test fixture with manually known expected results.
 */
const FIXTURE_CANDIDATES = [
  {
    id: "CAND-T1",
    numericId: 1,
    name: "Aarav Sharma",
    email: "aarav.sharma@mail.example.org",
    mobileNumber: "+91 98234 56789",
    currentCompany: "Infosys",
    jobsAssociated: [
      { jobId: "JOB-106", jobTitle: "UI/UX Designer", currentStage: "Technical Round" },
      { jobId: "JOB-105", jobTitle: "Senior Software Engineer", currentStage: "Hired" },
      { jobId: "JOB-101", jobTitle: "Frontend Developer", currentStage: "Applied" },
    ],
    education: [{ qualification: "B.Tech", institution: "NIT Surathkal", graduationYear: 2020 }],
    appliedDate: "2025-05-15",
    expectedSalary: 1200000,
    reviewed: false,
  },
  {
    id: "CAND-T2",
    numericId: 2,
    name: "Neil D'Souza",
    email: "neil.dsouza@career.example.com",
    mobileNumber: "", // Missing mobile
    currentCompany: "", // Missing company
    jobsAssociated: [
      { jobId: "JOB-106", jobTitle: "UI/UX Designer", currentStage: "Hired" },
    ],
    education: [{ qualification: "B.E.", institution: "RVCE", graduationYear: 2021 }],
    appliedDate: "2026-01-10",
    expectedSalary: 900000,
    reviewed: true,
  },
  {
    id: "CAND-T3",
    numericId: 3,
    name: "Meera Nair",
    email: "meera.nair@work.example.org",
    mobileNumber: "+91 99111 22334",
    currentCompany: "Google",
    jobsAssociated: [], // No associated jobs
    education: [{ qualification: "M.Tech", institution: "BITS", graduationYear: 2019 }],
    appliedDate: "", // Missing date
    expectedSalary: null, // Missing salary
    reviewed: false,
  },
  {
    id: "CAND-T4",
    numericId: 4,
    name: "Priya Verma",
    email: "priya.verma@inbox.example.net",
    mobileNumber: "+91 97400 88990",
    currentCompany: "Google",
    jobsAssociated: [
      { jobId: "JOB-101", jobTitle: "Frontend Developer", currentStage: "Interview" },
      { jobId: "JOB-102", jobTitle: "Backend Developer", currentStage: "Screening" },
    ],
    education: [{ qualification: "MCA", institution: "Anna University", graduationYear: 2022 }],
    appliedDate: "2026-06-20",
    expectedSalary: 1850000,
    reviewed: false,
  },
];

describe("1–6. Individual field filters & text operators", () => {
  it("1. Name filtering (contains, does not contain, is, is not, starts with, case & trim)", () => {
    const containsRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("candidateName", { operator: "contains", value: "  aarav  " }),
    ]);
    assert.deepEqual(containsRes.map((c) => c.id), ["CAND-T1"]);

    const specialCharRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("candidateName", { operator: "contains", value: "D'SOUZA" }),
    ]);
    assert.deepEqual(specialCharRes.map((c) => c.id), ["CAND-T2"]);

    const startsWithRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("candidateName", { operator: "starts_with", value: "Priya" }),
    ]);
    assert.deepEqual(startsWithRes.map((c) => c.id), ["CAND-T4"]);

    const notContainsRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("candidateName", { operator: "not_contains", value: "Aarav" }),
    ]);
    assert.deepEqual(notContainsRes.map((c) => c.id), ["CAND-T2", "CAND-T3", "CAND-T4"]);
  });

  it("2. Email filtering", () => {
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("email", { operator: "contains", value: "career.example.com" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T2"]);
  });

  it("3. Mobile filtering (handles spacing and ignores missing mobile numbers)", () => {
    const byCompactDigits = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("mobileNumber", { operator: "contains", value: "9823456789" }),
    ]);
    assert.deepEqual(byCompactDigits.map((c) => c.id), ["CAND-T1"]);

    // CAND-T2 has missing mobileNumber -> must NOT match even under 'not_contains' or 'is_not'
    const notContainsRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("mobileNumber", { operator: "not_contains", value: "98234" }),
    ]);
    assert.deepEqual(notContainsRes.map((c) => c.id), ["CAND-T3", "CAND-T4"]);
  });

  it("4. Company filtering (missing company must not match 'is not')", () => {
    const googleRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("currentCompany", { operator: "is", value: "Google" }),
    ]);
    assert.deepEqual(googleRes.map((c) => c.id), ["CAND-T3", "CAND-T4"]);

    const notGoogleRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("currentCompany", { operator: "is_not", value: "Google" }),
    ]);
    // Only CAND-T1 (Infosys); CAND-T2 has missing company so must not match
    assert.deepEqual(notGoogleRes.map((c) => c.id), ["CAND-T1"]);
  });

  it("5 & 6. Job and Stage filtering (candidate with no jobs never matches)", () => {
    const jobRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { operator: "is", value: "Frontend Developer" }),
    ]);
    assert.deepEqual(jobRes.map((c) => c.id), ["CAND-T1", "CAND-T4"]);

    const jobNotRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { operator: "is_not", value: "Frontend Developer" }),
    ]);
    // CAND-T3 has [] jobsAssociated -> excluded; only CAND-T2 matches
    assert.deepEqual(jobNotRes.map((c) => c.id), ["CAND-T2"]);

    const stageRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("currentStage", { operator: "is", value: "Interview" }),
    ]);
    assert.deepEqual(stageRes.map((c) => c.id), ["CAND-T4"]);
  });
});

describe("7–9. Critical Job + Stage coupling & AND/OR evaluation", () => {
  it("7. Job = UI/UX Designer AND Stage = Hired MUST exclude CAND-T1 and return only CAND-T2", () => {
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { combinator: "AND", operator: "is", value: "UI/UX Designer" }),
      createFilterCondition("currentStage", { combinator: "AND", operator: "is", value: "Hired" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T2"]);
  });

  it("7b. Job = UI/UX Designer AND Stage = Technical Round MUST return CAND-T1", () => {
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { combinator: "AND", operator: "is", value: "UI/UX Designer" }),
      createFilterCondition("currentStage", { combinator: "AND", operator: "is", value: "Technical Round" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T1"]);
  });

  it("7c. Job = Senior Software Engineer AND Stage = Hired MUST return CAND-T1", () => {
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { combinator: "AND", operator: "is", value: "Senior Software Engineer" }),
      createFilterCondition("currentStage", { combinator: "AND", operator: "is", value: "Hired" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T1"]);
  });

  it("8. Job = Frontend Developer OR Stage = Hired returns CAND-T1, CAND-T2, CAND-T4", () => {
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("job", { combinator: "AND", operator: "is", value: "Frontend Developer" }),
      createFilterCondition("currentStage", { combinator: "OR", operator: "is", value: "Hired" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T1", "CAND-T2", "CAND-T4"]);
  });

  it("9. Combined DNF AND/OR groups evaluate with exact precedence", () => {
    // (Company = Infosys AND Salary > 1000000) OR (Job = Backend Developer AND Stage = Screening)
    const res = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("currentCompany", { combinator: "AND", operator: "is", value: "Infosys" }),
      createFilterCondition("expectedSalary", { combinator: "AND", operator: "gt", value: "1000000" }),
      createFilterCondition("job", { combinator: "OR", operator: "is", value: "Backend Developer" }),
      createFilterCondition("currentStage", { combinator: "AND", operator: "is", value: "Screening" }),
    ]);
    assert.deepEqual(res.map((c) => c.id), ["CAND-T1", "CAND-T4"]);
  });
});

describe("10–13. Salary range, Date range, Missing values, Global search, Empty results", () => {
  it("10. Expected salary operators and inclusive boundaries (missing salary excluded)", () => {
    const betweenRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("expectedSalary", {
        operator: "between",
        minValue: "900000",
        maxValue: "1200000",
      }),
    ]);
    assert.deepEqual(betweenRes.map((c) => c.id), ["CAND-T1", "CAND-T2"]);

    const ltRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("expectedSalary", { operator: "lt", value: "1000000" }),
    ]);
    // CAND-T3 has null salary -> must NOT match lt
    assert.deepEqual(ltRes.map((c) => c.id), ["CAND-T2"]);
  });

  it("11. Applied date operators and boundaries (missing date excluded)", () => {
    const betweenRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("appliedDate", {
        operator: "between",
        minValue: "2026-01-10",
        maxValue: "2026-06-20",
      }),
    ]);
    assert.deepEqual(betweenRes.map((c) => c.id), ["CAND-T2", "CAND-T4"]);

    const beforeRes = filterCandidates(FIXTURE_CANDIDATES, "", [
      createFilterCondition("appliedDate", { operator: "before", value: "2026-01-01" }),
    ]);
    // CAND-T3 has empty date -> must NOT match before
    assert.deepEqual(beforeRes.map((c) => c.id), ["CAND-T1"]);
  });

  it("12. Global search across name, email, mobile, company, job", () => {
    assert.deepEqual(
      filterCandidates(FIXTURE_CANDIDATES, "Backend Developer", []).map((c) => c.id),
      ["CAND-T4"]
    );
    assert.deepEqual(
      filterCandidates(FIXTURE_CANDIDATES, "  infosys  ", []).map((c) => c.id),
      ["CAND-T1"]
    );
    assert.deepEqual(
      filterCandidates(FIXTURE_CANDIDATES, "9740088990", []).map((c) => c.id),
      ["CAND-T4"]
    );
    assert.equal(filterCandidates(FIXTURE_CANDIDATES, "   ", []).length, 4);
  });

  it("13. Returns empty set for impossible criteria and rejects invalid bounds", () => {
    const emptyRes = filterCandidates(FIXTURE_CANDIDATES, "NO_MATCH_XYZ", []);
    assert.equal(emptyRes.length, 0);

    const invalidSalary = validateFilterConditions([
      createFilterCondition("expectedSalary", {
        operator: "between",
        minValue: "2000000",
        maxValue: "500000",
      }),
    ]);
    assert.ok(invalidSalary.errors.length > 0);
  });
});

describe("14–15. Sorting, Pagination & Seeded 2,500-Candidate Dataset", () => {
  it("14. Sorts Name, Applied Date, Expected Salary asc/desc with missing values pushed to bottom", () => {
    const byNameAsc = sortCandidates(FIXTURE_CANDIDATES, { field: "name", direction: "asc" });
    assert.deepEqual(byNameAsc.map((c) => c.id), ["CAND-T1", "CAND-T3", "CAND-T2", "CAND-T4"]);

    const byDateDesc = sortCandidates(FIXTURE_CANDIDATES, { field: "appliedDate", direction: "desc" });
    // CAND-T3 has missing date -> always last
    assert.deepEqual(byDateDesc.map((c) => c.id), ["CAND-T4", "CAND-T2", "CAND-T1", "CAND-T3"]);

    const bySalaryAsc = sortCandidates(FIXTURE_CANDIDATES, { field: "expectedSalary", direction: "asc" });
    // CAND-T3 has null salary -> always last
    assert.deepEqual(bySalaryAsc.map((c) => c.id), ["CAND-T2", "CAND-T1", "CAND-T4", "CAND-T3"]);
  });

  it("15. Paginates 2,500 deterministic records and checks edge-case presence", () => {
    const dataset = generateMockCandidates();
    assert.equal(dataset.length, TOTAL_MOCK_CANDIDATES);

    const p1 = paginateItems(dataset, 1, 25);
    assert.equal(p1.items.length, 25);
    assert.equal(p1.totalPages, 100);
    assert.equal(p1.startItem, 1);
    assert.equal(p1.endItem, 25);

    const clamped = paginateItems(FIXTURE_CANDIDATES, 99, 25);
    assert.equal(clamped.safePage, 1);
    assert.equal(clamped.startItem, 1);
    assert.equal(clamped.endItem, 4);

    assert.ok(dataset.some((c) => !c.mobileNumber), "missing mobile edge case exists");
    assert.ok(dataset.some((c) => !c.currentCompany), "missing company edge case exists");
    assert.ok(dataset.some((c) => c.jobsAssociated.length === 0), "empty jobs edge case exists");
    assert.ok(dataset.some((c) => c.jobsAssociated.length >= 5), "long job list edge case exists");
    assert.ok(dataset.some((c) => c.education.length >= 4), "long education edge case exists");

    const validIds = new Set(JOB_CATALOG.map((j) => j.jobId));
    for (const c of dataset) {
      for (const j of c.jobsAssociated) {
        assert.ok(validIds.has(j.jobId));
      }
    }

    const ordered = getOrderedJobs(FIXTURE_CANDIDATES[0].jobsAssociated, [
      createFilterCondition("job", { operator: "is", value: "Frontend Developer" }),
    ]);
    assert.equal(ordered[0].jobTitle, "Frontend Developer");
  });
});
