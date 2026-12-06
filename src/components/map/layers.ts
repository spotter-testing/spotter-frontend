import type { LayerProps } from "react-map-gl/maplibre"

export const MAP_STYLE =
  "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"

export const heatmapLayer = (hour: number, visible: boolean): LayerProps => ({
  id: "weather-heat",
  type: "heatmap",
  layout: { visibility: visible ? "visible" : "none" },
  paint: {
    "heatmap-weight": ["get", `w${hour}`],
    "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 4, 0.8, 9, 2],
    "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 4, 18, 8, 40, 11, 70],
    "heatmap-opacity": 0.75,
    "heatmap-color": [
      "interpolate",
      ["linear"],
      ["heatmap-density"],
      0, "rgba(34,197,94,0)",
      0.15, "rgba(34,197,94,0.45)",
      0.35, "rgba(234,179,8,0.7)",
      0.55, "rgba(249,115,22,0.8)",
      0.75, "rgba(220,38,38,0.85)",
      1, "rgba(88,28,135,0.92)",
    ],
  },
})

export const routeHitLayer: LayerProps = {
  id: "routes-hit",
  type: "line",
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-width": 18, "line-opacity": 0 },
}

export const routeOtherLayer: LayerProps = {
  id: "routes-other",
  type: "line",
  filter: ["!=", ["get", "selected"], true],
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-color": "#94a3b8", "line-width": 4, "line-opacity": 0.75 },
}

export const selectedCasingLayer: LayerProps = {
  id: "selected-casing",
  type: "line",
  layout: { "line-cap": "round", "line-join": "round" },
  paint: { "line-color": "#ffffff", "line-width": 10 },
}

export const selectedRiskLayer: LayerProps = {
  id: "selected-risk",
  type: "line",
  layout: { "line-cap": "butt", "line-join": "round" },
  paint: { "line-color": ["get", "color"], "line-width": 6 },
}

export const checkpointLayer: LayerProps = {
  id: "checkpoints",
  type: "circle",
  paint: {
    "circle-radius": ["case", ["get", "selected"], 7, 4.5],
    "circle-color": ["get", "color"],
    "circle-stroke-color": "#ffffff",
    "circle-stroke-width": ["case", ["get", "selected"], 2, 1],
    "circle-opacity": ["case", ["get", "selected"], 1, 0.6],
  },
}
