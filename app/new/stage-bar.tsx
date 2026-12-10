"use client";

// The preview's switch: the three stages on one line, in the same words and
// colours as the cards on Home.

import { setStage, STAGES, useStage } from "./day-focus";
import { toneStyle } from "./ui";

export function StageBar() {
  const at = useStage();
  return (
    <div className="b2-stagebar" role="group" aria-label="Preview which stage">
      {STAGES.map((st) => (
        <button key={st.key} type="button" style={toneStyle(st.tone)} aria-pressed={at === st.key} onClick={() => setStage(st.key)}>{st.label}</button>
      ))}
    </div>
  );
}
