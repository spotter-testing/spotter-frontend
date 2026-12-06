import { useState } from "react"
import { ArrowLeft, ChevronDown, Truck } from "lucide-react"
import { toast } from "sonner"
import { apiErrorMessage } from "@/api/routes"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouteSearch, useSlowNotice } from "@/hooks/useRouteSearch"
import { formatFullTime, formatLb } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/store/useAppStore"
import { CheckpointList } from "./CheckpointList"
import { RouteCard } from "./RouteCard"
import { RouteForm } from "./RouteForm"

export function Panel() {
  const [collapsed, setCollapsed] = useState(false)
  const search = useRouteSearch()
  const slow = useSlowNotice(search.isPending)

  const picking = useAppStore((s) => s.picking)
  // On mobile the sheet folds away while a point is being picked, so the map is visible.
  const isCollapsed = collapsed || picking !== null

  const view = useAppStore((s) => s.view)
  const params = useAppStore((s) => s.params)
  const routes = useAppStore((s) => s.routes)
  const selectedRouteId = useAppStore((s) => s.selectedRouteId)
  const { setResult, setView, selectRoute, focusCheckpoint } = useAppStore.getState()

  const selected = routes.find((r) => r.id === selectedRouteId) ?? null

  function handleSubmit(p: Parameters<typeof setResult>[0]) {
    search.mutate(p, {
      onSuccess: (res) => setResult(p, res),
      onError: (error) =>
        toast.error("Could not fetch routes", {
          description: apiErrorMessage(error),
        }),
    })
  }

  return (
    <aside
      className={cn(
        "absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-2xl border-t bg-background shadow-2xl transition-[max-height] duration-300",
        isCollapsed ? "max-h-[84px]" : "max-h-[62dvh]",
        "md:static md:max-h-none md:w-[400px] md:shrink-0 md:rounded-none md:border-t-0 md:border-r md:shadow-none",
      )}
    >
      {/* mobile bottom-sheet handle */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-center py-2 md:hidden"
        aria-label={isCollapsed ? "Expand panel" : "Collapse panel"}
      >
        <span className="h-1.5 w-10 rounded-full bg-muted-foreground/30" />
      </button>

      <header className="flex items-center gap-2 px-4 pb-3 md:pt-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Truck className="size-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm leading-tight font-semibold">
            Weather-Aware Truck Routing
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            {params
              ? `${params.origin} → ${params.destination}`
              : "Pick the safest route for your load"}
          </p>
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          className="md:hidden"
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle panel"
        >
          <ChevronDown className={cn("transition-transform", isCollapsed && "rotate-180")} />
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto border-t px-4 py-4">
        {view === "form" && (
          <div className="flex flex-col gap-4">
            <RouteForm
              loading={search.isPending}
              initial={params}
              onSubmit={handleSubmit}
            />
            {search.isPending ? (
              <div className="flex flex-col gap-3" aria-busy>
                {slow && (
                  <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                    The server is waking up (free tier). The first request can
                    take up to a minute…
                  </p>
                )}
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
                <Skeleton className="h-28 w-full rounded-xl" />
              </div>
            ) : (
              routes.length > 0 &&
              params && (
                <div className="flex flex-col gap-3">
                  <p className="text-xs text-muted-foreground">
                    {routes.length} routes · {formatFullTime(params.departure)} ·{" "}
                    {formatLb(params.loadLb)}
                  </p>
                  {routes.map((r) => (
                    <RouteCard
                      key={r.id}
                      route={r}
                      selected={r.id === selectedRouteId}
                      onSelect={() => selectRoute(r.id)}
                      onDetails={() => setView("detail")}
                    />
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {view === "detail" && selected && (
          <div className="flex flex-col gap-3">
            <Button
              size="sm"
              variant="ghost"
              className="self-start"
              onClick={() => setView("form")}
            >
              <ArrowLeft /> All routes
            </Button>
            <div>
              <h2 className="text-sm font-semibold">{selected.name}</h2>
              <p className="text-xs text-muted-foreground">
                {selected.checkpoints.length} checkpoints · tap one to fly there
              </p>
            </div>
            <CheckpointList route={selected} onFocus={focusCheckpoint} />
          </div>
        )}
      </div>
    </aside>
  )
}
