import { create } from "zustand"
import type {
  HeatmapCollection,
  PickTarget,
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
  /** Form field whose point is being chosen on the map; while set, map clicks only pick a point. */
  picking: PickTarget | null
  /** Latest point chosen on the map. Each pick is a new object, so the form detects it by identity. */
  picked: { target: PickTarget; place: Place } | null
  /** Points chosen on the map but not searched yet; drawn as the A / B markers. */
  draft: Partial<Record<PickTarget, Place>>

  startPicking: (target: PickTarget) => void
  cancelPicking: () => void
  completePick: (target: PickTarget, place: Place) => void
  clearDraft: (target: PickTarget) => void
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
  picking: null,
  picked: null,
  draft: {},

  startPicking: (target) => set({ picking: target, focus: null }),
  cancelPicking: () => set({ picking: null }),
  completePick: (target, place) =>
    set((s) => ({
      picking: null,
      picked: { target, place },
      draft: { ...s.draft, [target]: place },
    })),
  clearDraft: (target) =>
    set((s) => {
      const draft = { ...s.draft }
      delete draft[target]
      return { draft }
    }),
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
      picking: null,
      draft: {},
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
