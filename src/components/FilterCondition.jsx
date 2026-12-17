import { X } from "lucide-react";
import {
  APPLICATION_STAGES,
  COMPANY_NAMES,
  JOB_CATALOG,
} from "../data/mockCandidates.js";
import { FIELD_OPTIONS, OPERATORS_FOR_FIELD } from "../utils/candidateUtils.js";

export default function FilterCondition({
  condition,
  index,
  onChange,
  onRemove,
  onSubmitEnter,
}) {
  const operators = OPERATORS_FOR_FIELD[condition.field] || [];

  function handleFieldChange(nextField) {
    const defaultOperator = OPERATORS_FOR_FIELD[nextField][0].value;
    onChange(condition.id, {
      field: nextField,
      operator: defaultOperator,
      value: "",
      minValue: "",
      maxValue: "",
    });
  }

  function handleOperatorChange(nextOperator) {
    onChange(condition.id, {
      operator: nextOperator,
      value: "",
      minValue: "",
      maxValue: "",
    });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmitEnter();
    }
  }

  const isCompanyDropdown =
    condition.field === "currentCompany" &&
    (condition.operator === "is" || condition.operator === "is_not");

  return (
    <div
      className={`filter-condition-row ${
        index > 0 && condition.combinator === "OR" ? "is-or-branch" : ""
      }`}
    >
      {index === 0 ? (
        <span className="condition-prefix">Where</span>
      ) : (
        <select
          className={`combinator-select ${
            condition.combinator === "OR" ? "is-or" : "is-and"
          }`}
          value={condition.combinator}
          onChange={(e) => onChange(condition.id, { combinator: e.target.value })}
          aria-label={`Logical combinator for condition ${index + 1}`}
        >
          <option value="AND">AND</option>
          <option value="OR">OR</option>
        </select>
      )}

      <select
        className="control-input"
        value={condition.field}
        onChange={(e) => handleFieldChange(e.target.value)}
        aria-label={`Filter condition ${index + 1} field`}
      >
        {FIELD_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        className="control-input"
        value={condition.operator}
        onChange={(e) => handleOperatorChange(e.target.value)}
        aria-label={`Filter condition ${index + 1} operator`}
      >
        {operators.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>

      <div className="condition-value-slot">
        {(condition.field === "candidateName" ||
          condition.field === "email" ||
          condition.field === "mobileNumber" ||
          (condition.field === "currentCompany" && !isCompanyDropdown)) && (
          <input
            type="text"
            className="control-input"
            placeholder={
              condition.field === "email"
                ? "Enter email address or domain..."
                : condition.field === "mobileNumber"
                  ? "Enter mobile digits (e.g. 98234)..."
                  : condition.field === "currentCompany"
                    ? "Enter company name..."
                    : "Enter candidate name..."
            }
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            onKeyDown={handleKeyDown}
            aria-label={`Filter condition ${index + 1} value`}
          />
        )}

        {isCompanyDropdown && (
          <select
            className="control-input"
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            aria-label={`Filter condition ${index + 1} company`}
          >
            <option value="">Select company...</option>
            {COMPANY_NAMES.map((company) => (
              <option key={company} value={company}>
                {company}
              </option>
            ))}
          </select>
        )}

        {condition.field === "job" && (
          <select
            className="control-input"
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            aria-label={`Filter condition ${index + 1} job`}
          >
            <option value="">Select job...</option>
            {JOB_CATALOG.map((job) => (
              <option key={job.jobId} value={job.jobTitle}>
                {job.jobTitle}
              </option>
            ))}
          </select>
        )}

        {condition.field === "currentStage" && (
          <select
            className="control-input"
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            aria-label={`Filter condition ${index + 1} stage`}
          >
            <option value="">Select stage...</option>
            {APPLICATION_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        )}

        {condition.field === "expectedSalary" && condition.operator === "between" && (
          <div className="range-inputs">
            <input
              type="number"
              min={0}
              step={25000}
              className="control-input"
              placeholder="Min ₹"
              value={condition.minValue}
              onChange={(e) => onChange(condition.id, { minValue: e.target.value })}
              onKeyDown={handleKeyDown}
              aria-label={`Filter condition ${index + 1} minimum expected salary`}
            />
            <span className="range-sep">to</span>
            <input
              type="number"
              min={0}
              step={25000}
              className="control-input"
              placeholder="Max ₹"
              value={condition.maxValue}
              onChange={(e) => onChange(condition.id, { maxValue: e.target.value })}
              onKeyDown={handleKeyDown}
              aria-label={`Filter condition ${index + 1} maximum expected salary`}
            />
          </div>
        )}

        {condition.field === "expectedSalary" && condition.operator !== "between" && (
          <input
            type="number"
            min={0}
            step={25000}
            className="control-input"
            placeholder="Amount in INR (e.g. 900000)"
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            onKeyDown={handleKeyDown}
            aria-label={`Filter condition ${index + 1} expected salary`}
          />
        )}

        {condition.field === "appliedDate" && condition.operator === "between" && (
          <div className="range-inputs">
            <input
              type="date"
              className="control-input"
              value={condition.minValue}
              onChange={(e) => onChange(condition.id, { minValue: e.target.value })}
              aria-label={`Filter condition ${index + 1} applied from date`}
            />
            <span className="range-sep">to</span>
            <input
              type="date"
              className="control-input"
              value={condition.maxValue}
              onChange={(e) => onChange(condition.id, { maxValue: e.target.value })}
              aria-label={`Filter condition ${index + 1} applied to date`}
            />
          </div>
        )}

        {condition.field === "appliedDate" && condition.operator !== "between" && (
          <input
            type="date"
            className="control-input"
            value={condition.value}
            onChange={(e) => onChange(condition.id, { value: e.target.value })}
            aria-label={`Filter condition ${index + 1} applied date`}
          />
        )}
      </div>

      <button
        type="button"
        className="btn-icon-remove"
        onClick={() => onRemove(condition.id)}
        aria-label={`Remove filter condition ${index + 1}`}
        title="Remove condition"
      >
        <X size={15} />
      </button>
    </div>
  );
}
