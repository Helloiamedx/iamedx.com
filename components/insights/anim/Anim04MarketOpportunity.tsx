import { InsightAnimFigure } from "./InsightAnimFigure";

const GOLD = "#b38b50";
const LAUNCH = "#648f78";
const LATE = "#c47762";

/**
 * 04 — market attention curve with the delayed-delivery marker.
 * Cycle: 3s curve draw, 3s hold, 1s late marker, then the replay hold.
 * Colour here is data, not chrome: gold = window, green = launch, red = miss.
 */
export function Anim04MarketOpportunity() {
  return (
    <InsightAnimFigure
      eyebrow="04 / Market Opportunity"
      title="The Cost of Missing the Launch Window"
      cycleMs={5600}
    >
      <svg
        className="insight-anim__svg"
        role="img"
        aria-label="Conceptual market attention curve peaking around game launch, with lower attention 30 days later"
        viewBox="0 0 680 340"
      >
        <rect x="205" y="40" width="145" height="235" fill={GOLD} opacity="0.1" />
        <text x="277" y="30" fill={GOLD} fontSize="13" textAnchor="middle">
          Key Sales Window
        </text>
        <path
          className="insight-anim__curve"
          d="M55 250 C130 247 175 200 205 130 S260 35 290 85 S380 225 480 242 S570 253 640 256"
          fill="none"
          stroke={GOLD}
          strokeWidth="3"
        />
        <path d="M55 40 V275 H650" fill="none" opacity="0.4" stroke="currentColor" />
        <text x="55" y="20" fill="currentColor" fontSize="12">
          Market Attention
        </text>
        <path d="M250 60 V275" stroke={LAUNCH} strokeDasharray="5 4" />
        <text x="250" y="296" fill={LAUNCH} fontSize="13" textAnchor="middle">
          Game Launch
        </text>
        <g className="insight-anim__late">
          <path d="M480 65 V275" stroke={LATE} strokeDasharray="5 4" />
          <circle cx="480" cy="242" r="5" fill={LATE} />
          <text x="480" y="55" fill={LATE} fontSize="13" textAnchor="middle">
            Delayed Delivery
          </text>
          <text x="480" y="296" fill={LATE} fontSize="13" textAnchor="middle">
            30 Days After Launch
          </text>
        </g>
        <text x="650" y="325" fill="currentColor" fontSize="12" textAnchor="end">
          Time →
        </text>
      </svg>
    </InsightAnimFigure>
  );
}
