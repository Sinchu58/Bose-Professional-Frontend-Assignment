import { APPLICATION_STAGES } from "../data/mockCandidates.js";
import { getStageToneClass } from "../utils/candidateUtils.js";

export default function StageEditor({ stage, label, onChange }) {
  return (
    <select
      className={`stage-select ${getStageToneClass(stage)}`}
      value={stage}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        e.stopPropagation();
        onChange(e.target.value);
      }}
      aria-label={label}
    >
      {APPLICATION_STAGES.map((optionStage) => (
        <option key={optionStage} value={optionStage}>
          {optionStage}
        </option>
      ))}
    </select>
  );
}
