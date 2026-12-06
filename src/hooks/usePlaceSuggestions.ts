import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { fetchPlaceSuggestions } from "@/api/routes"

const DEBOUNCE_MS = 450 // Nominatim's usage policy allows ~1 request per second
const MIN_CHARS = 3

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return debounced
}

/** Debounced, cached place autocomplete backed by the Django `/geocode/` endpoint. */
export function usePlaceSuggestions(text: string) {
  const query = useDebounced(text.trim(), DEBOUNCE_MS)
  const { data } = useQuery({
    queryKey: ["places", query.toLowerCase()],
    queryFn: ({ signal }) => fetchPlaceSuggestions(query, signal),
    enabled: query.length >= MIN_CHARS,
    staleTime: 24 * 60 * 60 * 1000,
    retry: false, // autocomplete is a nicety: fail silently, the form still works
  })
  return data ?? []
}
