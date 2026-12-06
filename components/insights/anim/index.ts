import type { ComponentType } from "react";
import { Anim01DevelopmentProcess } from "./Anim01DevelopmentProcess";
import { Anim02DevelopmentLeadTime } from "./Anim02DevelopmentLeadTime";
import { Anim03LaunchCoordination } from "./Anim03LaunchCoordination";
import { Anim04MarketOpportunity } from "./Anim04MarketOpportunity";

/**
 * Body directive `!anim[01]` → the figure. Keys are deliberately short ("01"),
 * with the prototype's full file stem accepted as an alias so an article can
 * cite either form.
 */
const INSIGHT_ANIMS: Record<string, ComponentType> = {
  "01": Anim01DevelopmentProcess,
  "01-development-process": Anim01DevelopmentProcess,
  "02": Anim02DevelopmentLeadTime,
  "02-development-lead-time": Anim02DevelopmentLeadTime,
  "03": Anim03LaunchCoordination,
  "03-launch-coordination": Anim03LaunchCoordination,
  "04": Anim04MarketOpportunity,
  "04-market-opportunity": Anim04MarketOpportunity,
};

export function getInsightAnim(key: string) {
  return INSIGHT_ANIMS[key.trim().toLowerCase()] ?? null;
}
