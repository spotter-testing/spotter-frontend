import { RISK_META, RISK_ORDER } from "@/lib/risk"
import type { RiskLevel } from "@/types"

/** Segmented bar: proportion of route miles per risk level. */
export function RiskBar({ miles }: { miles: Record<RiskLevel, number> }) {
  const total = RISK_ORDER.reduce((s, r) => s + miles[r], 0) || 1
  return (
    <div
      className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
      role="img"
      aria-label={RISK_ORDER.filter((r) => miles[r] > 0)
        .map((r) => `${Math.round(miles[r])} miles ${RISK_META[r].label}`)
        .join(", ")}
    >
      {RISK_ORDER.map((r) =>
        miles[r] > 0 ? (
          <div
            key={r}
            title={`${RISK_META[r].label}: ${Math.round(miles[r])} mi`}
            style={{
              width: `${(miles[r] / total) * 100}%`,
              backgroundColor: RISK_META[r].color,
            }}
          />
        ) : null,
      )}
    </div>
  )
}
