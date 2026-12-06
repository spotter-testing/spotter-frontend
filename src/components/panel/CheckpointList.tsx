import { RISK_META } from "@/lib/risk"
import { formatShortTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Route } from "@/types"
import { RiskBadge } from "@/components/RiskBadge"

interface Props {
  route: Route
  onFocus: (checkpointId: string) => void
}

export function CheckpointList({ route, onFocus }: Props) {
  return (
    <ol className="flex flex-col">
      {route.checkpoints.map((cp, i) => (
        <li key={cp.id}>
          <button
            type="button"
            onClick={() => onFocus(cp.id)}
            className="group flex w-full gap-3 rounded-lg px-1 py-2 text-left hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <div className="flex flex-col items-center">
              <span
                className="mt-1 size-3 shrink-0 rounded-full border-2 border-background ring-1 ring-border"
                style={{ backgroundColor: RISK_META[cp.risk].color }}
              />
              <span
                className={cn(
                  "mt-1 w-px flex-1 bg-border",
                  i === route.checkpoints.length - 1 && "hidden",
                )}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  Mile {cp.mile}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {formatShortTime(cp.eta)}
                  </span>
                </p>
                <RiskBadge risk={cp.risk} />
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {cp.reason}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground/80 tabular-nums">
                {cp.windMph} mph · {cp.rainInHr} in/hr rain · {cp.snowInHr}{" "}
                in/hr snow
              </p>
            </div>
          </button>
        </li>
      ))}
    </ol>
  )
}
