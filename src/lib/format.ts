import { format } from "date-fns"

export function formatDuration(totalMin: number): string {
  const h = Math.floor(totalMin / 60)
  const m = Math.round(totalMin % 60)
  return h > 0 ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`
}

export const formatMiles = (mi: number) =>
  `${Math.round(mi).toLocaleString("en-US")} mi`

export const formatLb = (lb: number) => `${lb.toLocaleString("en-US")} lb`

/** "Mon 14:30" */
export const formatShortTime = (iso: string | Date) =>
  format(new Date(iso), "EEE HH:mm")

/** "Mon, Dec 7 · 14:30" */
export const formatFullTime = (iso: string | Date) =>
  format(new Date(iso), "EEE, MMM d · HH:mm")
