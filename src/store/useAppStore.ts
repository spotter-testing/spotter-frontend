import { create } from "zustand"
import type {
  HeatmapCollection,
  Place,
  Route,
  RouteSearchResult,
  SearchParams,
} from "@/types"

export type PanelView = "form" | "detail"

interface AppState {
  view: PanelView
  params: SearchParams | null
  origin: Place | null
  destination: Place | null
  routes: Route[]
  heatmap: HeatmapCollection | null
  selectedRouteId: string | null
  /** Forecast hour offset from departure (0–48) */
  hour: number
  playing: boolean
  showHeatmap: boolean
  /** Used to make the map fly to a checkpoint (nonce lets the same id re-trigger) */
  focus: { checkpointId: string; nonce: number } | null

  setResult: (params: SearchParams, result: RouteSearchResult) => void
  setView: (view: PanelView) => void
  selectRoute: (id: string) => void
  focusCheckpoint: (id: string) => void
  clearFocus: () => void
  setHour: (hour: number) => void
  setPlaying: (playing: boolean) => void
  toggleHeatmap: () => void
  reset: () => void
}

export const useAppStore = create<AppState>((set) => ({
  view: "form",
  params: null,
  origin: null,
  destination: null,
  routes: [],
  heatmap: null,
  selectedRouteId: null,
  hour: 0,
  playing: false,
  showHeatmap: true,
  focus: null,

  setResult: (params, result) =>
    set({
      params,
      origin: result.origin,
      destination: result.destination,
      routes: result.routes,
      heatmap: result.heatmap,
      selectedRouteId: result.routes[0]?.id ?? null,
      view: "form",
      hour: 0,
      playing: false,
      focus: null,
    }),
  setView: (view) => set({ view }),
  selectRoute: (id) => set({ selectedRouteId: id }),
  focusCheckpoint: (id) =>
    set({ focus: { checkpointId: id, nonce: Date.now() } }),
  clearFocus: () => set({ focus: null }),
  setHour: (hour) => set({ hour }),
  setPlaying: (playing) => set({ playing }),
  toggleHeatmap: () => set((s) => ({ showHeatmap: !s.showHeatmap })),
  reset: () =>
    set({
      view: "form",
      routes: [],
      heatmap: null,
      selectedRouteId: null,
      playing: false,
      focus: null,
      hour: 0,
    }),
}))
