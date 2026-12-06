import { InsightAnimFigure } from "./InsightAnimFigure";

/** 02 — relative lead time, standardized 100 vs. customized 133. Cycle: 2s grow + hold. */
export function Anim02DevelopmentLeadTime() {
  return (
    <InsightAnimFigure
      eyebrow="02 / Relative Lead Time"
      title="More Time to Resolve Uncertainty"
      cycleMs={3600}
    >
      <div className="insight-anim__metric">
        <span>Standardized Products</span>
        <span className="insight-anim__value">100</span>
      </div>
      <div className="insight-anim__track">
        <div className="insight-anim__fill" style={{ width: "75.19%" }}>
          <div className="insight-anim__seg" style={{ flex: 2 }}>
            Development
          </div>
          <div className="insight-anim__seg" style={{ flex: 1 }}>
            Validation
          </div>
          <div className="insight-anim__seg" style={{ flex: 3 }}>
            Production &amp; Delivery
          </div>
        </div>
      </div>

      <div className="insight-anim__metric">
        <span>Highly Customized IP Products</span>
        <span className="insight-anim__value">133</span>
      </div>
      <div className="insight-anim__track">
        <div className="insight-anim__fill">
          <div className="insight-anim__seg" style={{ flex: 2 }}>
            Development
          </div>
          <div className="insight-anim__seg insight-anim__seg--gold" style={{ flex: 1.98 }}>
            Iterations &amp; Approvals
          </div>
          <div className="insight-anim__seg" style={{ flex: 1 }}>
            Validation
          </div>
          <div className="insight-anim__seg" style={{ flex: 3 }}>
            Production &amp; Delivery
          </div>
        </div>
      </div>

      <div className="insight-anim__big">+33%</div>
    </InsightAnimFigure>
  );
}
