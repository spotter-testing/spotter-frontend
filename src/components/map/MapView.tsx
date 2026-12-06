import { useEffect, useMemo, useRef, useState } from "react"
import MapGL, {
  Layer,
  Marker,
  NavigationControl,
  Popup,
  Source,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre"
import "maplibre-gl/dist/maplibre-gl.css"
import { maplibregl } from "@/lib/maplibre"
import type { FeatureCollection, LineString, Point } from "geojson"
import { Loader2, MapPin, X } from "lucide-react"
import { toast } from "sonner"
import { apiErrorMessage, isOutsideSupportedArea, reverseGeocode } from "@/api/routes"
import { NoticeDialog } from "@/components/NoticeDialog"
import { RiskBadge } from "@/components/RiskBadge"
import { Button } from "@/components/ui/button"
import { formatShortTime } from "@/lib/format"
import { RISK_META } from "@/lib/risk"
import { useAppStore } from "@/store/useAppStore"
import type { Checkpoint, PickTarget, Place } from "@/types"
import {
  MAP_STYLE,
  checkpointLayer,
  heatmapLayer,
  routeHitLayer,
  routeOtherLayer,
  selectedCasingLayer,
  selectedRiskLayer,
} from "./layers"

const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] }

function EndpointMarker({ place, letter }: { place: Place; letter: "A" | "B" }) {
  return (
    <Marker longitude={place.lng} latitude={place.lat} anchor="center">
      <div
        title={place.label}
        className="flex size-7 items-center justify-center rounded-full border-2 border-background bg-primary text-xs font-bold text-primary-foreground shadow-md"
      >
        {letter}
      </div>
    </Marker>
  )
}

export function MapView() {
  const mapRef = useRef<MapRef>(null)
  const [hover, setHover] = useState<{ routeId: string; id: string } | null>(null)

  const routes = useAppStore((s) => s.routes)
  const heatmap = useAppStore((s) => s.heatmap)
  const selectedRouteId = useAppStore((s) => s.selectedRouteId)
  const hour = useAppStore((s) => s.hour)
  const showHeatmap = useAppStore((s) => s.showHeatmap)
  const focus = useAppStore((s) => s.focus)
  const picking = useAppStore((s) => s.picking)
  // A point picked on the map replaces the searched one until the next search.
  const origin = useAppStore((s) => s.draft.origin ?? s.origin)
  const destination = useAppStore((s) => s.draft.destination ?? s.destination)

  const [locating, setLocating] = useState(false)
  const locatingRef = useRef(false) // guards against a second click while the first is resolving
  const [outsideUs, setOutsideUs] = useState(false)

  // Escape leaves the selection mode (the outside-US dialog handles its own Escape).
  useEffect(() => {
    if (!picking || outsideUs) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") useAppStore.getState().cancelPicking()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [picking, outsideUs])

  const routesFC = useMemo<FeatureCollection<LineString>>(
    () => ({
      type: "FeatureCollection",
      features: routes.map((r) => ({
        type: "Feature",
        properties: { id: r.id, selected: r.id === selectedRouteId },
        geometry: { type: "LineString", coordinates: r.geometry },
      })),
    }),
    [routes, selectedRouteId],
  )

  const segmentsFC = useMemo<FeatureCollection<LineString>>(() => {
    const sel = routes.find((r) => r.id === selectedRouteId)
    return {
      type: "FeatureCollection",
      features: (sel?.segments ?? []).map((s) => ({
        type: "Feature",
        properties: { color: RISK_META[s.risk].color },
        geometry: { type: "LineString", coordinates: s.coordinates },
      })),
    }
  }, [routes, selectedRouteId])

  const checkpointsFC = useMemo<FeatureCollection<Point>>(
    () => ({
      type: "FeatureCollection",
      features: routes.flatMap((r) =>
        r.checkpoints.map((c) => ({
          type: "Feature" as const,
          properties: {
            id: c.id,
            routeId: r.id,
            color: RISK_META[c.risk].color,
            selected: r.id === selectedRouteId,
          },
          geometry: { type: "Point" as const, coordinates: c.coordinates },
        })),
      ),
    }),
    [routes, selectedRouteId],
  )

  // Fit the map to all routes when a new result arrives
  useEffect(() => {
    if (!routes.length) return
    let minLng = 180, minLat = 90, maxLng = -180, maxLat = -90
    for (const r of routes)
      for (const [lng, lat] of r.geometry) {
        minLng = Math.min(minLng, lng); maxLng = Math.max(maxLng, lng)
        minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat)
      }
    const desktop = window.matchMedia("(min-width: 768px)").matches
    mapRef.current?.fitBounds(
      [[minLng, minLat], [maxLng, maxLat]],
      {
        padding: desktop
          ? { top: 70, bottom: 130, left: 60, right: 90 }
          : { top: 150, bottom: Math.round(window.innerHeight * 0.55), left: 30, right: 30 },
        duration: 1000,
      },
    )
  }, [routes])

  // Fly to a checkpoint picked from the list (the popup is derived from `focus` below)
  useEffect(() => {
    if (!focus) return
    for (const r of routes) {
      const cp = r.checkpoints.find((c) => c.id === focus.checkpointId)
      if (cp) {
        mapRef.current?.flyTo({ center: cp.coordinates, zoom: 8, duration: 900 })
        return
      }
    }
  }, [focus, routes])

  // Mouse hover wins; otherwise show the checkpoint focused from the list.
  const hovered: Checkpoint | null = useMemo(() => {
    const find = (routeId: string | null, id: string) =>
      routes.find((r) => !routeId || r.id === routeId)?.checkpoints.find((c) => c.id === id) ?? null
    if (hover) return find(hover.routeId, hover.id)
    if (focus) return routes.flatMap((r) => r.checkpoints).find((c) => c.id === focus.checkpointId) ?? null
    return null
  }, [hover, focus, routes])

  function onMouseMove(e: MapLayerMouseEvent) {
    const f = e.features?.find((x) => x.layer.id === "checkpoints")
    setHover((prev) => {
      if (!f) return prev && null
      const next = { routeId: String(f.properties.routeId), id: String(f.properties.id) }
      return prev?.id === next.id ? prev : next
    })
  }

  async function pickPoint(target: PickTarget, lat: number, lng: number) {
    if (locatingRef.current) return
    locatingRef.current = true
    setLocating(true)
    try {
      const place = await reverseGeocode(lat, lng)
      // Cancelled (Escape / Cancel) while the lookup was running: drop the result.
      if (useAppStore.getState().picking !== target) return
      useAppStore.getState().completePick(target, place)
    } catch (error) {
      // Stay in selection mode so the driver can try another point.
      if (isOutsideSupportedArea(error)) setOutsideUs(true)
      else
        toast.error("Could not select that point", {
          description: apiErrorMessage(error),
        })
    } finally {
      locatingRef.current = false
      setLocating(false)
    }
  }

  function onClick(e: MapLayerMouseEvent) {
    const { selectRoute, setView, focusCheckpoint, clearFocus, picking } =
      useAppStore.getState()
    // Selection mode has priority over selecting routes and checkpoints.
    if (picking) {
      void pickPoint(picking, e.lngLat.lat, e.lngLat.lng)
      return
    }
    const cp = e.features?.find((x) => x.layer.id === "checkpoints")
    if (cp) {
      selectRoute(String(cp.properties.routeId))
      focusCheckpoint(String(cp.properties.id))
      setView("detail")
      return
    }
    const route = e.features?.find((x) => x.layer.id === "routes-hit")
    if (route) selectRoute(String(route.properties.id))
    else clearFocus()
  }

  return (
    <>
      <MapGL
        ref={mapRef}
        mapLib={maplibregl}
        initialViewState={{ longitude: -100.5, latitude: 37, zoom: 4.2 }}
        mapStyle={MAP_STYLE}
        style={{ width: "100%", height: "100%" }}
        interactiveLayerIds={["checkpoints", "routes-hit"]}
        onMouseMove={onMouseMove}
        onClick={onClick}
        cursor={picking ? (locating ? "progress" : "crosshair") : hovered ? "pointer" : undefined}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position="top-right" showCompass={false} />

        {/* order matters: heatmap under routes under checkpoints */}
        <Source id="heat" type="geojson" data={heatmap ?? EMPTY}>
          <Layer {...heatmapLayer(hour, showHeatmap && !!heatmap)} />
        </Source>

        <Source id="routes" type="geojson" data={routesFC}>
          <Layer {...routeHitLayer} />
          <Layer {...routeOtherLayer} />
        </Source>

        <Source id="selected" type="geojson" data={segmentsFC}>
          <Layer {...selectedCasingLayer} />
          <Layer {...selectedRiskLayer} />
        </Source>

        <Source id="checkpoints" type="geojson" data={checkpointsFC}>
          <Layer {...checkpointLayer} />
        </Source>

        {origin && <EndpointMarker place={origin} letter="A" />}
        {destination && <EndpointMarker place={destination} letter="B" />}

        {hovered && !picking && (
          <Popup
            longitude={hovered.coordinates[0]}
            latitude={hovered.coordinates[1]}
            anchor="bottom"
            offset={12}
            closeButton={false}
            closeOnClick={false}
            maxWidth="240px"
          >
            <div className="flex flex-col gap-1 text-xs text-foreground">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">Mile {hovered.mile}</span>
                <RiskBadge risk={hovered.risk} />
              </div>
              <span className="text-muted-foreground">
                ETA {formatShortTime(hovered.eta)}
              </span>
              <span className="tabular-nums">
                Wind {hovered.windMph} mph · Rain {hovered.rainInHr} · Snow{" "}
                {hovered.snowInHr} in/hr
              </span>
              <span className="text-muted-foreground">{hovered.reason}</span>
            </div>
          </Popup>
        )}
      </MapGL>

      {picking && (
        <div
          role="status"
          className="absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background py-1 pr-1 pl-3 text-sm shadow-lg"
        >
          {locating ? (
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
          ) : (
            <MapPin className="size-4 text-primary" aria-hidden />
          )}
          <span>
            {locating
              ? "Finding the nearest road…"
              : `Click on the map to set the ${picking}`}
          </span>
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label="Cancel map selection"
            onClick={() => useAppStore.getState().cancelPicking()}
          >
            <X />
          </Button>
        </div>
      )}

      <NoticeDialog
        open={outsideUs}
        title="Outside the United States"
        description="For this first version, only locations inside the United States are supported. Please click a point within the US."
        onConfirm={() => setOutsideUs(false)}
      />
    </>
  )
}
