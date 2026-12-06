import type { FeatureCollection, Point } from "geojson"

export type RiskLevel = "low" | "moderate" | "high" | "severe" | "no_travel"

export type LngLat = [number, number]

/** Miles between weather samples along a route (spec: 10 / 25 / 50). */
export type CheckpointInterval = 10 | 25 | 50

export interface Place {
  label: string
  lat: number
  lng: number
}

export type LatLng = Pick<Place, "lat" | "lng">

/** Which form field a map click is currently filling. */
export type PickTarget = "origin" | "destination"

export interface SearchParams {
  /** Display text of the origin (what the driver sees in the form) */
  origin: string
  destination: string
  /** Exact point picked on the map; when set it is sent instead of the text */
  originPoint?: LatLng
  destinationPoint?: LatLng
  /** ISO 8601 departure date/time */
  departure: string
  loadLb: number
  intervalMi: CheckpointInterval
}

export interface Checkpoint {
  id: string
  mile: number
  coordinates: LngLat
  /** ISO 8601 estimated arrival at this checkpoint */
  eta: string
  risk: RiskLevel
  windMph: number
  rainInHr: number
  snowInHr: number
  /** Human readable explanation, e.g. "Wind 41 mph + load 45,000 lb → Severe" */
  reason: string
}

export interface RouteSegment {
  risk: RiskLevel
  coordinates: LngLat[]
}

export interface Route {
  id: string
  name: string
  distanceMi: number
  durationMin: number
  /** ISO 8601 */
  eta: string
  geometry: LngLat[]
  checkpoints: Checkpoint[]
  segments: RouteSegment[]
  milesByRisk: Record<RiskLevel, number>
  /** 0 (Low) … 4 (No Travel) */
  avgRisk: number
  recommended: boolean
  /** One-line explanation shown on the route card */
  summary: string
}

/** Points carrying one weight per forecast hour: w0 … w48 (0–1). */
export type HeatmapCollection = FeatureCollection<Point, Record<string, number>>

export interface RouteSearchResult {
  origin: Place
  destination: Place
  intervalMi: CheckpointInterval
  routes: Route[]
  heatmap: HeatmapCollection
}
