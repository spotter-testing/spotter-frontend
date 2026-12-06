import { useEffect, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { fetchRoutes } from "@/api/routes"

export function useRouteSearch() {
  return useMutation({ mutationFn: fetchRoutes })
}

/** True once `active` has been true for longer than `ms` (e.g. cold-starting backend). */
export function useSlowNotice(active: boolean, ms = 4000) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => setSlow(true), ms)
    return () => {
      clearTimeout(t)
      setSlow(false)
    }
  }, [active, ms])
  return slow
}
