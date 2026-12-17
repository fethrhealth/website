'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Draws a fixed-size stage scaled to fit its box. Decorative: the step's text alternative says the same thing. */
export function Fit({ W, H, children }: { W: number; H: number; children: ReactNode }): React.ReactElement {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const el = box.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setScale(Math.min(el.clientWidth / W, el.clientHeight / H, 1.15)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [W, H])
  return (
    <div ref={box} aria-hidden className="relative h-full w-full">
      <div className="absolute left-1/2 top-1/2" style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale || 1})`, visibility: scale ? 'visible' : 'hidden' }}>{children}</div>
    </div>
  )
}
