export const FIELD_OPTIONS = [
  { value: "candidateName", label: "Candidate Name" },
  { value: "email", label: "Email" },
  { value: "mobileNumber", label: "Mobile Number" },
  { value: "job", label: "Job Associated" },
  { value: "currentStage", label: "Current Stage" },
  { value: "currentCompany", label: "Current Company" },
  { value: "expectedSalary", label: "Expected Salary" },
  { value: "appliedDate", label: "Applied Date" },
];

const TEXT_OPERATORS = [
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "does not contain" },
  { value: "is", label: "is" },
  { value: "is_not", label: "is not" },
  { value: "starts_with", label: "starts with" },
];

export const OPERATORS_FOR_FIELD = {
  candidateName: TEXT_OPERATORS,
  email: TEXT_OPERATORS,
  mobileNumber: TEXT_OPERATORS,
  currentCompany: [
    { value: "is", label: "is" },
    { value: "is_not", label: "is not" },
    { value: "contains", label: "contains" },
    { value: "not_contains", label: "does not contain" },
    { value: "starts_with", label: "starts with" },
  ],
  job: [
    { value: "is", label: "is" },
    { value: "is_not", label: "is not" },
  ],
  currentStage: [
    { value: "is", label: "is" },
    { value: "is_not", label: "is not" },
  ],
  expectedSalary: [
    { value: "eq", label: "equals (=)" },
    { value: "gt", label: "greater than (>)" },
    { value: "lt", label: "less than (<)" },
    { value: "between", label: "between" },
  ],
  appliedDate: [
    { value: "is", label: "is" },
    { value: "before", label: "before" },
    { value: "after", label: "after" },
    { value: "between", label: "between" },
  ],
};

export function createFilterCondition(field = "job", overrides = {}) {
  const defaultOperator = OPERATORS_FOR_FIELD[field]?.[0]?.value ?? "is";
  return {
    id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    combinator: "AND",
    field,
    operator: defaultOperator,
    value: "",
    minValue: "",
    maxValue: "",
    ...overrides,
  };
}

/**
 * Validates draft filter conditions and returns { validConditions, incompleteCount, errors }.
 */
export function validateFilterConditions(conditions) {
  const validConditions = [];
  const errors = [];
  let incompleteCount = 0;

  for (const cond of conditions) {
    const normalizedCombinator = cond.combinator === "OR" ? "OR" : "AND";

    if (cond.operator === "between") {
      const minRaw = String(cond.minValue ?? "").trim();
      const maxRaw = String(cond.maxValue ?? "").trim();

      if (!minRaw && !maxRaw) {
        incompleteCount += 1;
        continue;
      }

      if (cond.field === "expectedSalary") {
        const minNum = minRaw ? Number(minRaw) : null;
        const maxNum = maxRaw ? Number(maxRaw) : null;

        if (
          (minNum !== null && (!Number.isFinite(minNum) || minNum < 0)) ||
          (maxNum !== null && (!Number.isFinite(maxNum) || maxNum < 0))
        ) {
          errors.push("Expected salary bounds must be valid non-negative numbers.");
          continue;
        }
        if (minNum !== null && maxNum !== null && minNum > maxNum) {
          errors.push("Minimum expected salary cannot exceed maximum expected salary.");
          continue;
        }
        validConditions.push({
          ...cond,
          combinator: normalizedCombinator,
          minValue: minRaw,
          maxValue: maxRaw,
        });
      } else if (cond.field === "appliedDate") {
        if (minRaw && maxRaw && minRaw > maxRaw) {
          errors.push("Applied start date cannot be after end date.");
          continue;
        }
        validConditions.push({
          ...cond,
          combinator: normalizedCombinator,
          minValue: minRaw,
          maxValue: maxRaw,
        });
      }
      continue;
    }

    const trimmed = String(cond.value ?? "").trim();
    if (!trimmed) {
      incompleteCount += 1;
      continue;
    }

    if (cond.field === "expectedSalary") {
      const parsed = Number(trimmed);
      if (!Number.isFinite(parsed) || parsed < 0) {
        errors.push("Expected salary filter must be a valid non-negative number.");
        continue;
      }
    }

    validConditions.push({
      ...cond,
      combinator: normalizedCombinator,
      value: trimmed,
    });
  }

  return { validConditions, incompleteCount, errors };
}

export function getValidConditions(conditions) {
  return validateFilterConditions(conditions).validConditions;
}

function evaluateTextOperator(rawCandidateValue, operator, filterValue) {
  const candidateText = String(rawCandidateValue ?? "").trim().toLowerCase();
  const target = String(filterValue ?? "").trim().toLowerCase();

  // Missing candidate values must never accidentally match negative operators.
  if (!candidateText || !target) return false;

  switch (operator) {
    case "is":
      return candidateText === target;
    case "is_not":
      return candidateText !== target;
    case "contains":
      return candidateText.includes(target);
    case "not_contains":
      return !candidateText.includes(target);
    case "starts_with":
      return candidateText.startsWith(target);
    default:
      return false;
  }
}

function evaluateSingleScalarCondition(candidate, condition) {
  const val = String(condition.value ?? "").trim();

  switch (condition.field) {
    case "candidateName":
      return evaluateTextOperator(candidate.name, condition.operator, val);

    case "email":
      return evaluateTextOperator(candidate.email, condition.operator, val);

    case "mobileNumber": {
      const candidatePhone = String(candidate.mobileNumber ?? "").trim();
      if (!candidatePhone) return false;
      // Allow matching with or without spacing when digits are searched
      const compactPhone = candidatePhone.replace(/[\s()-]/g, "").toLowerCase();
      const compactTarget = val.replace(/[\s()-]/g, "").toLowerCase();
      if (
        condition.operator === "contains" ||
        condition.operator === "not_contains" ||
        condition.operator === "is" ||
        condition.operator === "is_not" ||
        condition.operator === "starts_with"
      ) {
        const directMatch = evaluateTextOperator(candidatePhone, condition.operator, val);
        const compactMatch = evaluateTextOperator(compactPhone, condition.operator, compactTarget);
        if (condition.operator === "not_contains" || condition.operator === "is_not") {
          return directMatch && compactMatch;
        }
        return directMatch || compactMatch;
      }
      return false;
    }

    case "currentCompany":
      return evaluateTextOperator(candidate.currentCompany, condition.operator, val);

    case "expectedSalary": {
      if (
        candidate.expectedSalary === null ||
        candidate.expectedSalary === undefined ||
        !Number.isFinite(candidate.expectedSalary)
      ) {
        return false;
      }
      if (condition.operator === "between") {
        const minRaw = String(condition.minValue ?? "").trim();
        const maxRaw = String(condition.maxValue ?? "").trim();
        const minNum = minRaw ? Number(minRaw) : null;
        const maxNum = maxRaw ? Number(maxRaw) : null;
        if (minNum === null && maxNum === null) return false;
        if (minNum !== null && candidate.expectedSalary < minNum) return false;
        if (maxNum !== null && candidate.expectedSalary > maxNum) return false;
        return true;
      }
      const target = Number(val);
      if (!Number.isFinite(target)) return false;
      if (condition.operator === "gt") return candidate.expectedSalary > target;
      if (condition.operator === "gte") return candidate.expectedSalary >= target;
      if (condition.operator === "lt") return candidate.expectedSalary < target;
      if (condition.operator === "lte") return candidate.expectedSalary <= target;
      if (condition.operator === "eq") return candidate.expectedSalary === target;
      return false;
    }

    case "appliedDate": {
      const candidateDate = String(candidate.appliedDate ?? "").trim();
      if (!candidateDate) return false;

      if (condition.operator === "between") {
        const fromDate = String(condition.minValue ?? "").trim();
        const toDate = String(condition.maxValue ?? "").trim();
        if (!fromDate && !toDate) return false;
        if (fromDate && candidateDate < fromDate) return false;
        if (toDate && candidateDate > toDate) return false;
        return true;
      }
      if (condition.operator === "is") return candidateDate === val;
      if (condition.operator === "before") return candidateDate < val;
      if (condition.operator === "after") return candidateDate > val;
      return false;
    }

    default:
      return false;
  }
}

/**
 * Evaluates a single AND-group of rules against a candidate.
 * CRITICAL: When both Job Associated and Current Stage rules appear in the
 * same AND-group, they are evaluated against the SAME JobApplication entry.
 */
function matchesAndGroup(candidate, groupRules) {
  const scalarRules = [];
  const jobRules = [];
  const stageRules = [];

  for (const rule of groupRules) {
    if (rule.field === "job") jobRules.push(rule);
    else if (rule.field === "currentStage") stageRules.push(rule);
    else scalarRules.push(rule);
  }

  for (const rule of scalarRules) {
    if (!evaluateSingleScalarCondition(candidate, rule)) {
      return false;
    }
  }

  if (jobRules.length === 0 && stageRules.length === 0) {
    return true;
  }

  const jobs = Array.isArray(candidate.jobsAssociated) ? candidate.jobsAssociated : [];
  if (jobs.length === 0) {
    return false;
  }

  const positiveJobs = jobRules.filter((r) => r.operator === "is");
  const negativeJobs = jobRules.filter((r) => r.operator === "is_not");

  for (const negJob of negativeJobs) {
    if (jobs.some((app) => app.jobTitle === negJob.value)) {
      return false;
    }
  }

  const stagePredicate = (appStage) =>
    stageRules.every((sr) =>
      sr.operator === "is_not" ? appStage !== sr.value : appStage === sr.value
    );

  // Both positive job rules and stage rules -> must match on the SAME JobApplication
  if (positiveJobs.length > 0) {
    return positiveJobs.every((posJob) =>
      jobs.some(
        (app) =>
          app.jobTitle === posJob.value &&
          (stageRules.length === 0 || stagePredicate(app.currentStage))
      )
    );
  }

  // Only stage rules (and optional negative job rules already verified above)
  if (stageRules.length > 0) {
    const hasPositiveStage = stageRules.some((sr) => sr.operator === "is");
    if (hasPositiveStage) {
      return jobs.some((app) => stagePredicate(app.currentStage));
    }
    // Only negative stage rules (e.g. Current Stage is not Rejected)
    return jobs.every((app) => stagePredicate(app.currentStage));
  }

  return true;
}

/**
 * Splits conditions into OR-separated AND-groups (standard DNF precedence: AND binds tighter than OR).
 */
export function splitConditionsIntoOrGroups(conditions) {
  const groups = [];
  let currentGroup = [];

  conditions.forEach((cond, idx) => {
    if (idx > 0 && cond.combinator === "OR") {
      if (currentGroup.length > 0) {
        groups.push(currentGroup);
      }
      currentGroup = [cond];
    } else {
      currentGroup.push(cond);
    }
  });

  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

export function filterCandidates(candidates, searchQuery, appliedConditions, reviewFilter = "all") {
  const query = String(searchQuery ?? "").trim().toLowerCase();
  const compactQuery = query.replace(/[\s()-]/g, "");
  const activeRules = getValidConditions(appliedConditions);

  if (!query && activeRules.length === 0 && reviewFilter === "all") {
    return [...candidates];
  }

  const orGroups = splitConditionsIntoOrGroups(activeRules);

  return candidates.filter((candidate) => {
    if (reviewFilter === "reviewed" && !candidate.reviewed) return false;
    if (reviewFilter === "pending" && candidate.reviewed) return false;

    if (query) {
      const searchable = [
        candidate.id,
        candidate.name,
        candidate.email,
        candidate.mobileNumber,
        candidate.currentCompany,
        ...(candidate.jobsAssociated || []).map((j) => j.jobTitle),
      ];
      const matchesQuery = searchable.some((item) => {
        const text = String(item || "").toLowerCase();
        if (!text) return false;
        if (text.includes(query)) return true;
        if (compactQuery && text.replace(/[\s()-]/g, "").includes(compactQuery)) return true;
        return false;
      });
      if (!matchesQuery) return false;
    }

    if (orGroups.length === 0) return true;

    return orGroups.some((group) => matchesAndGroup(candidate, group));
  });
}

export function sortCandidates(candidates, sortConfig) {
  const dir = sortConfig.direction === "asc" ? 1 : -1;
  return [...candidates].sort((a, b) => {
    if (sortConfig.field === "name") {
      const cmp = (a.name || "").localeCompare(b.name || "");
      return cmp !== 0 ? cmp * dir : a.numericId - b.numericId;
    }

    if (sortConfig.field === "appliedDate") {
      const aDate = String(a.appliedDate ?? "").trim();
      const bDate = String(b.appliedDate ?? "").trim();
      if (!aDate && !bDate) return a.numericId - b.numericId;
      if (!aDate) return 1; // Always push missing dates to the bottom
      if (!bDate) return -1;
      const cmp = aDate.localeCompare(bDate);
      return cmp !== 0 ? cmp * dir : a.numericId - b.numericId;
    }

    if (sortConfig.field === "expectedSalary") {
      const aValid = Number.isFinite(a.expectedSalary);
      const bValid = Number.isFinite(b.expectedSalary);
      if (!aValid && !bValid) return a.numericId - b.numericId;
      if (!aValid) return 1; // Always push missing salaries to the bottom
      if (!bValid) return -1;
      const cmp = a.expectedSalary - b.expectedSalary;
      return cmp !== 0 ? cmp * dir : a.numericId - b.numericId;
    }

    return a.numericId - b.numericId;
  });
}

export function paginateItems(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paged = items.slice(startIndex, startIndex + pageSize);

  return {
    items: paged,
    safePage,
    totalPages,
    startItem: items.length === 0 ? 0 : startIndex + 1,
    endItem: Math.min(startIndex + pageSize, items.length),
  };
}

/**
 * Surfaces jobs matching active job/stage filters first inside table & profile lists.
 */
export function getOrderedJobs(jobs, appliedConditions = []) {
  if (!Array.isArray(jobs) || jobs.length === 0) return [];
  const jobRules = appliedConditions.filter((c) => c.field === "job" && c.operator === "is");
  const stageRules = appliedConditions.filter(
    (c) => c.field === "currentStage" && c.operator === "is"
  );

  if (jobRules.length === 0 && stageRules.length === 0) {
    return jobs;
  }

  return [...jobs].sort((a, b) => {
    const aJobMatch = jobRules.length === 0 || jobRules.some((r) => r.value === a.jobTitle);
    const aStageMatch = stageRules.length === 0 || stageRules.some((r) => r.value === a.currentStage);
    const bJobMatch = jobRules.length === 0 || jobRules.some((r) => r.value === b.jobTitle);
    const bStageMatch = stageRules.length === 0 || stageRules.some((r) => r.value === b.currentStage);

    const aScore = (aJobMatch && aStageMatch ? 2 : 0) + (aJobMatch || aStageMatch ? 1 : 0);
    const bScore = (bJobMatch && bStageMatch ? 2 : 0) + (bJobMatch || bStageMatch ? 1 : 0);
    return bScore - aScore;
  });
}

export function formatSalary(amount) {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) {
    return "Not specified";
  }
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export function formatDate(isoDate) {
  if (!isoDate) return "—";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatConditionLabel(cond) {
  const fieldLabel = FIELD_OPTIONS.find((f) => f.value === cond.field)?.label ?? cond.field;

  if (cond.field === "expectedSalary" && cond.operator === "between") {
    const minTxt = cond.minValue ? formatSalary(Number(cond.minValue)) : "Any";
    const maxTxt = cond.maxValue ? formatSalary(Number(cond.maxValue)) : "Any";
    return `${fieldLabel}: ${minTxt} – ${maxTxt}`;
  }

  if (cond.field === "appliedDate" && cond.operator === "between") {
    const fromTxt = cond.minValue ? formatDate(cond.minValue) : "Any";
    const toTxt = cond.maxValue ? formatDate(cond.maxValue) : "Any";
    return `${fieldLabel}: ${fromTxt} – ${toTxt}`;
  }

  const opLabel =
    OPERATORS_FOR_FIELD[cond.field]?.find((o) => o.value === cond.operator)?.label ?? cond.operator;

  let displayVal = cond.value;
  if (cond.field === "expectedSalary") displayVal = formatSalary(Number(cond.value));
  else if (cond.field === "appliedDate") displayVal = formatDate(cond.value);

  return `${fieldLabel} ${opLabel} ${displayVal}`;
}

export function getInitials(name = "") {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function getStageToneClass(stage) {
  switch (stage) {
    case "Hired":
    case "Offer":
      return "stage-badge-green";
    case "Screening":
    case "Shortlisted":
      return "stage-badge-blue";
    case "Interview":
    case "Technical Round":
      return "stage-badge-amber";
    case "Rejected":
      return "stage-badge-red";
    case "Applied":
    default:
      return "stage-badge-neutral";
  }
}

export const todayISO = () => new Date().toISOString().slice(0, 10);
