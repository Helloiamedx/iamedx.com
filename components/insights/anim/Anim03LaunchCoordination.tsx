import type { CSSProperties } from "react";
import { InsightAnimFigure } from "./InsightAnimFigure";

const delay = (index: number) => ({ "--i": index } as CSSProperties);

type Bar = { label: string; left: string; width: string; gold?: boolean };

const CAMPAIGN_BARS: Bar[] = [
  { label: "Trailer Release", left: "0%", width: "27%" },
  { label: "Social Media Promotion", left: "28%", width: "28%" },
  { label: "Pre-launch Campaign", left: "57%", width: "28%" },
];

const MERCH_BARS: Bar[] = [
  { label: "Development", left: "0%", width: "30%", gold: true },
  { label: "Production", left: "31%", width: "27%", gold: true },
  { label: "QC", left: "59%", width: "12%", gold: true },
  { label: "Logistics", left: "72%", width: "13%", gold: true },
];

function Lane({ bars }: { bars: Bar[] }) {
  return (
    <div className="insight-anim__lane">
      {bars.map((bar, index) => (
        <div
          key={bar.label}
          className={
            bar.gold ? "insight-anim__bar insight-anim__bar--gold" : "insight-anim__bar"
          }
          style={{ left: bar.left, width: bar.width, ...delay(index) }}
        >
          {bar.label}
        </div>
      ))}
    </div>
  );
}

/** 03 — marketing campaign and merchandise tracks converging on one deadline. Cycle: 1.5s stagger + 1.2s grow + hold. */
export function Anim03LaunchCoordination() {
  return (
    <InsightAnimFigure
      eyebrow="03 / Launch Coordination"
      title="Two Timelines. One Deadline."
      cycleMs={4500}
    >
      <div className="insight-anim__timeline">
        <div className="insight-anim__deadline" aria-hidden="true" />
        <p className="insight-anim__label">IP Marketing Campaign</p>
        <Lane bars={CAMPAIGN_BARS} />
        <p className="insight-anim__label">Merchandise Development &amp; Delivery</p>
        <Lane bars={MERCH_BARS} />
      </div>
      <div className="insight-anim__launch">↑ Official Game Launch</div>
    </InsightAnimFigure>
  );
}
