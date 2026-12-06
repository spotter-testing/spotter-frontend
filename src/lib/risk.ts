import {
  Ban,
  CircleAlert,
  CircleCheck,
  OctagonAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react"
import type { RiskLevel } from "@/types"

export const RISK_ORDER: RiskLevel[] = [
  "low",
  "moderate",
  "high",
  "severe",
  "no_travel",
]

export const RISK_META: Record<
  RiskLevel,
  { label: string; color: string; icon: LucideIcon }
> = {
  low: { label: "Low", color: "#22c55e", icon: CircleCheck },
  moderate: { label: "Moderate", color: "#eab308", icon: CircleAlert },
  high: { label: "High", color: "#f97316", icon: TriangleAlert },
  severe: { label: "Severe", color: "#dc2626", icon: OctagonAlert },
  no_travel: { label: "No Travel", color: "#581c87", icon: Ban },
}

export const riskIndex = (risk: RiskLevel) => RISK_ORDER.indexOf(risk)

export function avgRiskLabel(avg: number): string {
  return RISK_META[RISK_ORDER[Math.min(4, Math.round(avg))]].label
}
