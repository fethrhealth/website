import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Reduced-motion preference, read after mount so the server and first client render match. */
export function useStill(): boolean {
  const reduced = useReducedMotion()
  const [still, setStill] = useState(false)
  useEffect(() => setStill(Boolean(reduced)), [reduced])
  return still
}
