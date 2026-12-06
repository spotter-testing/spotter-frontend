import axios, { isAxiosError } from "axios"
import type { LatLng, Place, RouteSearchResult, SearchParams } from "@/types"

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000/api",
  timeout: 90_000, // free-tier backends can take a while to wake up
  // Skips ngrok's free-tier interstitial page when the API is served through a tunnel.
  headers: { "ngrok-skip-browser-warning": "true" },
})

/** The API takes free text or a literal "lat,lng"; a map-picked point wins over the text. */
const toQuery = (text: string, point?: LatLng) =>
  point ? `${point.lat.toFixed(6)},${point.lng.toFixed(6)}` : text

export async function fetchRoutes(
  params: SearchParams,
): Promise<RouteSearchResult> {
  const { data } = await http.post<RouteSearchResult>("/routes/", {
    origin: toQuery(params.origin, params.originPoint),
    destination: toQuery(params.destination, params.destinationPoint),
    departure: params.departure,
    load_lb: params.loadLb,
    interval_mi: params.intervalMi,
  })
  return data
}

export async function fetchPlaceSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<Place[]> {
  const { data } = await http.get<{ results: Place[] }>("/geocode/", {
    params: { q: query },
    signal,
  })
  return data.results
}

/** Nearest road to a map click, with a readable label. Rejects outside the supported area. */
export async function reverseGeocode(lat: number, lng: number): Promise<Place> {
  const { data } = await http.get<Place>("/geocode/reverse/", {
    params: { lat, lng },
  })
  return data
}

/** True when the backend refused a location because it is outside the United States. */
export function isOutsideSupportedArea(error: unknown): boolean {
  return (
    isAxiosError(error) &&
    (error.response?.data as { code?: string } | undefined)?.code ===
      "outside_supported_area"
  )
}

const FIELD_LABELS: Record<string, string> = {
  origin: "Origin",
  destination: "Destination",
  departure: "Departure",
  load_lb: "Load weight",
  interval_mi: "Sampling interval",
}

/** Turns any failed request into a sentence that is safe to show to the driver. */
export function apiErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "The server took too long to respond. Please try again."
    }
    if (!error.response) {
      return "Cannot reach the server. Check your connection and try again."
    }
    const data: unknown = error.response.data
    if (data && typeof data === "object") {
      const body = data as Record<string, unknown>
      // Domain errors: { detail: "Could not find a location for ..." }
      if (typeof body.detail === "string") return body.detail
      // DRF validation errors: { departure: ["..."] }
      const [field, messages] = Object.entries(body)[0] ?? []
      if (field && messages) {
        const text = [messages].flat().join(" ")
        return `${FIELD_LABELS[field] ?? field}: ${text}`
      }
    }
  }
  return "Something went wrong. Please try again."
}
