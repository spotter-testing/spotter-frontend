import * as maplibregl from "maplibre-gl"
// MapLibre v5+ ships its worker as a separate ES module; Vite must serve it explicitly.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url"

maplibregl.setWorkerUrl(workerUrl)

export { maplibregl }
