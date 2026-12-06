import { RISK_META, RISK_ORDER } from "@/lib/risk"

export function Legend() {
  return (
    <div
      className="pointer-events-none absolute top-[92px] left-3 z-10 flex flex-wrap gap-1.5 md:top-3 md:right-14 md:left-auto md:flex-col md:gap-1 md:rounded-xl md:border md:bg-background/95 md:p-3 md:shadow-lg md:backdrop-blur"
      aria-label="Risk legend"
    >
      <p className="hidden text-xs font-semibold md:block">Weather risk</p>
      {RISK_ORDER.map((r) => {
        const { label, color, icon: Icon } = RISK_META[r]
        return (
          <span
            key={r}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background/95 px-2 py-0.5 text-[11px] md:border-0 md:bg-transparent md:p-0 md:text-xs"
          >
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: color }}
              aria-hidden
            />
            <Icon className="hidden size-3 md:block" aria-hidden />
            {label}
          </span>
        )
      })}
    </div>
  )
}
