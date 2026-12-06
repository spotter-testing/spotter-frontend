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
import { RiskBadge } from "@/components/RiskBadge"
import { formatShortTime } from "@/lib/format"
import { RISK_META } from "@/lib/risk"
import { useAppStore } from "@/store/useAppStore"
import type { Checkpoint, Place } from "@/types"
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
  const origin = useAppStore((s) => s.origin)
  const destination = useAppStore((s) => s.destination)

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

  function onClick(e: MapLayerMouseEvent) {
    const { selectRoute, setView, focusCheckpoint, clearFocus } = useAppStore.getState()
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
    <MapGL
      ref={mapRef}
      mapLib={maplibregl}
      initialViewState={{ longitude: -100.5, latitude: 37, zoom: 4.2 }}
      mapStyle={MAP_STYLE}
      style={{ width: "100%", height: "100%" }}
      interactiveLayerIds={["checkpoints", "routes-hit"]}
      onMouseMove={onMouseMove}
      onClick={onClick}
      cursor={hovered ? "pointer" : undefined}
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

      {hovered && (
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
  )
}
