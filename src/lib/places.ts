/**
 * Short, readable name for a geocoder label:
 * "Chicago, South Chicago Township, Cook County, Illinois, United States" -> "Chicago, Illinois"
 */
export function shortLabel(label: string): string {
  const parts = label
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && p !== "United States" && !/^\d+(-\d+)?$/.test(p))
  if (/^\d/.test(label.trim())) return label // street addresses stay intact
  if (parts.length <= 2) return parts.join(", ") || label
  return `${parts[0]}, ${parts[parts.length - 1]}`
}
