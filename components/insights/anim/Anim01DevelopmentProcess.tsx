import { Fragment, type CSSProperties } from "react";
import { InsightAnimFigure } from "./InsightAnimFigure";

/** Stagger index consumed by `.playing .insight-anim__step { animation-delay }`. */
const delay = (index: number) => ({ "--i": index } as CSSProperties);

const STANDARD_STEPS = [
  "Established Solution",
  "Minor Adjustments",
  "Sample Approval",
  "Mass Production",
];

/** Custom-path steps keep their original stagger slots (0–3, then 7 and 8). */
const CUSTOM_STEPS = [
  { label: "Design", slot: 0 },
  { label: "Materials & Processes", slot: 1 },
  { label: "Prototyping", slot: 2 },
  { label: "Testing & Refinement", slot: 3 },
  { label: "Approval", slot: 7 },
  { label: "Production", slot: 8 },
];

/** 01 — standardized path vs. iterative IP path. Cycle: 4.4s stagger + 7s highlight + hold. */
export function Anim01DevelopmentProcess() {
  return (
    <InsightAnimFigure
      eyebrow="01 / Product Development"
      title="Different Products. Different Development Approaches."
      cycleMs={12800}
    >
      <p className="insight-anim__label">Standardized Products</p>
      <div className="insight-anim__steps">
        {STANDARD_STEPS.map((label, index) => (
          <Fragment key={label}>
            {index > 0 ? (
              <span className="insight-anim__arrow" aria-hidden="true">
                →
              </span>
            ) : null}
            <div className="insight-anim__step" style={delay(index)}>
              {label}
            </div>
          </Fragment>
        ))}
      </div>

      <p className="insight-anim__label">Highly Customized IP Products</p>
      <div className="insight-anim__steps insight-anim__steps--custom">
        {CUSTOM_STEPS.map(({ label, slot }) => (
          <div key={label} className="insight-anim__step" style={delay(slot)}>
            {label}
          </div>
        ))}
      </div>

      <div className="insight-anim__loop">↶ Iterative Development &amp; Validation ↗</div>
    </InsightAnimFigure>
  );
}
