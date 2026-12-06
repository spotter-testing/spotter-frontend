import { useState, type FormEvent } from "react"
import { addDays, addHours, format } from "date-fns"
import { Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { usePlaceSuggestions } from "@/hooks/usePlaceSuggestions"
import { formatLb } from "@/lib/format"
import type { CheckpointInterval, SearchParams } from "@/types"

interface Props {
  loading: boolean
  initial?: SearchParams | null
  onSubmit: (params: SearchParams) => void
}

const INTERVALS: CheckpointInterval[] = [10, 25, 50]
const INPUT_FORMAT = "yyyy-MM-dd'T'HH:mm"
const MAX_LOAD_LB = 80_000

/** Popular freight hubs shown while the field is empty or has fewer than 3 characters. */
const PRESETS = [
  "Dallas, TX",
  "Denver, CO",
  "Houston, TX",
  "Los Angeles, CA",
  "Phoenix, AZ",
  "Chicago, IL",
  "Atlanta, GA",
  "Miami, FL",
  "New York, NY",
  "Seattle, WA",
]

/** "Chicago, South Chicago Township, Cook County, Illinois, United States" -> "Chicago, Illinois" */
function shortLabel(label: string): string {
  const parts = label.split(",").map((p) => p.trim())
  if (parts.length < 4 || /^\d/.test(parts[0])) return label // keep addresses intact
  return `${parts[0]}, ${parts[parts.length - 2]}`
}

function PlaceInput(props: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  const suggestions = usePlaceSuggestions(props.value)
  const typed = props.value.trim().length >= 3
  const options = typed ? suggestions.map((p) => shortLabel(p.label)) : PRESETS

  function pick(value: string) {
    props.onChange(value)
    setOpen(false)
  }

  return (
    <div className="relative flex flex-col gap-1.5">
      <Label htmlFor={props.id}>{props.label}</Label>
      <Input
        id={props.id}
        value={props.value}
        onChange={(e) => {
          props.onChange(e.target.value)
          setOpen(true)
        }}
        onFocus={(e) => {
          e.target.select() // typing replaces the current city instead of appending to it
          setOpen(true)
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="City or address"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${props.id}-options`}
        required
      />
      {open && options.length > 0 && (
        <ul
          id={`${props.id}-options`}
          role="listbox"
          className="absolute top-full z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border bg-popover p-1 text-sm shadow-lg"
        >
          {!typed && (
            <li className="px-2 py-1 text-xs text-muted-foreground" aria-hidden>
              Popular cities — or type any US city or address
            </li>
          )}
          {options.map((o) => (
            <li key={o} role="option" aria-selected={o === props.value}>
              <button
                type="button"
                className="w-full rounded-md px-2 py-1.5 text-left hover:bg-accent"
                onMouseDown={(e) => e.preventDefault()} // keep focus so onBlur doesn't close first
                onClick={() => pick(o)}
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function RouteForm({ loading, initial, onSubmit }: Props) {
  const [origin, setOrigin] = useState(initial?.origin ?? "Dallas, TX")
  const [destination, setDestination] = useState(
    initial?.destination ?? "Denver, CO",
  )
  const [departure, setDeparture] = useState(
    initial
      ? format(new Date(initial.departure), INPUT_FORMAT)
      : format(addHours(new Date(), 1), "yyyy-MM-dd'T'HH:00"),
  )
  const [loadLb, setLoadLb] = useState(initial?.loadLb ?? 42000)
  const [intervalMi, setIntervalMi] = useState<CheckpointInterval>(
    initial?.intervalMi ?? 25,
  )

  const valid = origin.trim() && destination.trim() && departure && loadLb > 0

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid || loading) return
    onSubmit({
      origin: origin.trim(),
      destination: destination.trim(),
      departure: new Date(departure).toISOString(),
      loadLb,
      intervalMi,
    })
  }

  const now = new Date()

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <PlaceInput id="origin" label="Origin" value={origin} onChange={setOrigin} />
      <PlaceInput
        id="destination"
        label="Destination"
        value={destination}
        onChange={setDestination}
      />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="departure">Departure date &amp; time</Label>
        <Input
          id="departure"
          type="datetime-local"
          value={departure}
          min={format(now, INPUT_FORMAT)}
          max={format(addDays(now, 10), INPUT_FORMAT)}
          onChange={(e) => setDeparture(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">
          Forecasts are available up to 10 days ahead.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="load">Load weight</Label>
          <span className="text-sm font-medium tabular-nums">
            {formatLb(loadLb)}
          </span>
        </div>
        <Slider
          min={0}
          max={MAX_LOAD_LB}
          step={1000}
          value={[loadLb]}
          onValueChange={(v) => setLoadLb(Array.isArray(v) ? v[0] : v)}
          aria-label="Load weight in pounds"
        />
        <Input
          id="load"
          type="number"
          min={1}
          max={MAX_LOAD_LB}
          step={1}
          value={loadLb}
          onChange={(e) => setLoadLb(Number(e.target.value))}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label id="interval-label">Weather checkpoint every</Label>
        <div
          role="group"
          aria-labelledby="interval-label"
          className="grid grid-cols-3 gap-2"
        >
          {INTERVALS.map((mi) => (
            <Button
              key={mi}
              type="button"
              variant={intervalMi === mi ? "default" : "outline"}
              aria-pressed={intervalMi === mi}
              onClick={() => setIntervalMi(mi)}
            >
              {mi} mi
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Smaller spacing gives finer risk detail but more checkpoints.
        </p>
      </div>

      <Button type="submit" size="lg" disabled={!valid || loading}>
        {loading ? (
          <>
            <Loader2 className="animate-spin" /> Finding routes…
          </>
        ) : (
          <>
            <Search /> Find routes
          </>
        )}
      </Button>
    </form>
  )
}
