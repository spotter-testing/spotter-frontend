import { useEffect } from "react"
import { addHours } from "date-fns"
import { Layers, Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { formatFullTime } from "@/lib/format"
import { useAppStore } from "@/store/useAppStore"

const MAX_HOUR = 48

export function ForecastSlider() {
  const params = useAppStore((s) => s.params)
  const hour = useAppStore((s) => s.hour)
  const playing = useAppStore((s) => s.playing)
  const showHeatmap = useAppStore((s) => s.showHeatmap)
  const { setHour, setPlaying, toggleHeatmap } = useAppStore.getState()

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      const h = useAppStore.getState().hour
      useAppStore.getState().setHour(h >= MAX_HOUR ? 0 : h + 1)
    }, 500)
    return () => clearInterval(id)
  }, [playing])

  if (!params) return null

  return (
    <div className="pointer-events-auto absolute inset-x-3 top-3 z-10 mx-auto max-w-xl rounded-xl border bg-background/95 p-3 shadow-lg backdrop-blur md:inset-x-6 md:top-auto md:bottom-6">
      <div className="mb-2 flex items-center gap-2">
        <Button
          size="icon"
          variant="secondary"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause forecast" : "Play forecast"}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tabular-nums">
            +{hour}h ·{" "}
            {formatFullTime(addHours(new Date(params.departure), hour))}
          </p>
          <p className="text-xs text-muted-foreground">
            Weather forecast along the corridor (0–48 h)
          </p>
        </div>
        <Button
          size="sm"
          variant={showHeatmap ? "default" : "outline"}
          onClick={toggleHeatmap}
          aria-pressed={showHeatmap}
        >
          <Layers /> Heatmap
        </Button>
      </div>
      <Slider
        min={0}
        max={MAX_HOUR}
        step={1}
        value={[hour]}
        onValueChange={(v) => setHour(Array.isArray(v) ? v[0] : v)}
        aria-label="Forecast hour"
      />
    </div>
  )
}
