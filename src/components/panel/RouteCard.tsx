import { ChevronRight, Clock, Route as RouteIcon, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { avgRiskLabel } from "@/lib/risk"
import { formatDuration, formatMiles, formatShortTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Route } from "@/types"
import { RiskBar } from "./RiskBar"

interface Props {
  route: Route
  selected: boolean
  onSelect: () => void
  onDetails: () => void
}

export function RouteCard({ route, selected, onSelect, onDetails }: Props) {
  const severe = route.milesByRisk.severe + route.milesByRisk.no_travel
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect()}
      className={cn(
        "cursor-pointer rounded-xl border bg-card p-3 text-left shadow-xs transition-colors hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        selected && "border-primary ring-1 ring-primary",
      )}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{route.name}</p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <RouteIcon className="size-3" aria-hidden />
              {formatMiles(route.distanceMi)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" aria-hidden />
              {formatDuration(route.durationMin)}
            </span>
            <span>ETA {formatShortTime(route.eta)}</span>
          </p>
        </div>
        {route.recommended && (
          <Badge className="shrink-0 gap-1">
            <Star className="size-3" aria-hidden />
            Recommended
          </Badge>
        )}
      </div>

      <RiskBar miles={route.milesByRisk} />

      <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
        <Stat label="Severe+" value={`${Math.round(severe)} mi`} />
        <Stat label="High" value={`${Math.round(route.milesByRisk.high)} mi`} />
        <Stat
          label="Avg risk"
          value={`${route.avgRisk.toFixed(1)} · ${avgRiskLabel(route.avgRisk)}`}
        />
      </dl>

      <p className="mt-2 text-xs text-muted-foreground">{route.summary}</p>

      {selected && (
        <Button
          size="sm"
          variant="secondary"
          className="mt-2 w-full"
          onClick={(e) => {
            e.stopPropagation()
            onDetails()
          }}
        >
          View checkpoints
          <ChevronRight data-icon="inline-end" />
        </Button>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}
