import { ForecastSlider } from "@/components/map/ForecastSlider"
import { Legend } from "@/components/map/Legend"
import { MapView } from "@/components/map/MapView"
import { Panel } from "@/components/panel/Panel"
import { useAppStore } from "@/store/useAppStore"

export default function App() {
  const hasRoutes = useAppStore((s) => s.routes.length > 0)

  return (
    <div className="relative h-dvh w-full overflow-hidden md:flex">
      <Panel />
      <main className="absolute inset-0 md:relative md:flex-1">
        <MapView />
        {hasRoutes && <Legend />}
        <ForecastSlider />
      </main>
    </div>
  )
}
