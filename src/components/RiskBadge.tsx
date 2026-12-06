import { RISK_META } from "@/lib/risk"
import type { RiskLevel } from "@/types"

/** Icon + text so risk never depends on color alone. */
export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const { label, color, icon: Icon } = RISK_META[risk]
  return (
    <span className="inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-xs font-medium whitespace-nowrap">
      <Icon className="size-3.5" style={{ color }} aria-hidden />
      {label}
    </span>
  )
}
