# Frontend: Weather-Aware Truck Routing

React + TypeScript + Vite client for a weather-aware truck routing app. The driver enters an origin, destination, departure time and load weight; the app shows up to three routes coloured by weather risk, a 48 h forecast heatmap with a time slider, and a checkpoint list with the expected conditions at each arrival time.

Stack: MapLibre GL (via react-map-gl), Tailwind + shadcn/ui (Base UI), TanStack Query, Zustand, Axios. The API is a separate Django project (`backend/`).

## Run locally

Node 20+:

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8000/api
npm run dev              # http://localhost:5173
```

Other scripts: `npm run build` (type-check + production build), `npm run lint`, `npm run preview`.

## Picking origin and destination on the map

Typing a city or address still works. Each field also has a pin button:

1. Pressing it opens a notice explaining that if the click is not on a road, the nearest road is selected.
2. After continuing, the map shows a "Click on the map to set the origin / destination" banner and a crosshair cursor. In this mode clicks only pick a point; they do not select routes or checkpoints. Escape, the banner's cancel button or pressing the pin again leaves the mode.
3. The click is resolved by the API (`GET /geocode/reverse/`). The field is filled with a short name such as "Amarillo, Texas", the A / B marker moves to the road point, and selection mode ends.
4. Clicks outside the United States open a notice (this first version only supports US locations) and keep the mode active so another point can be tried.

The exact point is sent to the route search as `"lat,lng"`. Editing the field text discards it. On mobile the bottom sheet folds away while a point is being picked.

## Layout

```
src/
  api/routes.ts          API client, reverse geocoding, friendly error messages
  store/useAppStore.ts   routes, forecast hour, focus and map-selection state
  components/
    map/                 MapView, layers, legend, forecast slider
    panel/               Panel, RouteForm, route cards, checkpoint list
    NoticeDialog.tsx     small notice / confirm modal
    ui/                  shadcn components
  hooks/                 place suggestions (debounced), route search
  lib/                   formatting, risk metadata, place labels, MapLibre setup
  types/index.ts
```

## Environment variables

`VITE_API_URL`: base URL of the Django API, including `/api`.
