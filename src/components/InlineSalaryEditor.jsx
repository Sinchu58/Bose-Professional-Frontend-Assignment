import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { formatSalary } from "../utils/candidateUtils.js";

export default function InlineSalaryEditor({ value, candidateName, onSave }) {
  const hasSalary = value !== null && value !== undefined && Number.isFinite(Number(value));
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(hasSalary ? String(value) : "");
  const [error, setError] = useState("");

  function handleStartEdit() {
    setDraft(hasSalary ? String(value) : "");
    setError("");
    setIsEditing(true);
  }

  function handleCancel() {
    setIsEditing(false);
    setError("");
    setDraft(hasSalary ? String(value) : "");
  }

  function handleSave() {
    const trimmed = draft.trim();
    const parsed = Number(trimmed);
    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0 || parsed > 100000000) {
      setError("Enter a valid positive amount.");
      return;
    }

    setError("");
    setIsEditing(false);
    const rounded = Math.round(parsed);
    if (rounded !== value) {
      onSave(rounded);
    }
  }

  if (!isEditing) {
    return (
      <button
        type="button"
        className={`salary-trigger ${hasSalary ? "" : "is-missing"}`}
        onClick={(e) => {
          e.stopPropagation();
          handleStartEdit();
        }}
        title="Click to edit expected salary"
        aria-label={`Edit expected salary for ${candidateName}`}
      >
        <span className="tabular-nums">
          {hasSalary ? formatSalary(value) : "—"}
        </span>
        <Pencil size={12} className="salary-edit-icon" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="salary-editor" onClick={(e) => e.stopPropagation()}>
      <div className="salary-editor-row">
        <input
          type="number"
          min={1}
          step={10000}
          className="salary-input"
          autoFocus
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSave();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              handleCancel();
            }
          }}
          aria-label={`New expected salary for ${candidateName}`}
        />
        <button
          type="button"
          className="salary-action-btn salary-save-btn"
          onClick={handleSave}
          aria-label="Save salary"
          title="Save"
        >
          <Check size={13} />
        </button>
        <button
          type="button"
          className="salary-action-btn salary-cancel-btn"
          onClick={handleCancel}
          aria-label="Cancel salary edit"
          title="Cancel"
        >
          <X size={13} />
        </button>
      </div>
      {error && <span className="inline-error">{error}</span>}
    </div>
  );
}
