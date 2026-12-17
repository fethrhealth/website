'use client'

import { useRef, type CSSProperties } from 'react'
import { motion, useInView } from 'framer-motion'
import { useStill } from './useStill'
import { timeline } from '@/data/iguana-migration-page'

const EASE = [0.4, 0, 0.2, 1] as const
const N = timeline.days.length
const pct = (x: number): number => ((x - 1) / N) * 100
// Staggered starts and lengths for the preparation bars. Decorative: this phase has no scale.
const PREP = [[4, 58], [14, 66], [30, 56], [20, 76]] as const

/** Section 05: an open-ended preparation phase, a break in the scale, then an illustrative week. */
export function MoveTimeline(): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const reduced = useStill()
  const show = inView || reduced
  const at = (delay: number, duration: number) => (reduced ? { duration: 0 } : { delay, duration, ease: EASE })

  return (
    <div>
      <div ref={ref} className="lg:grid lg:grid-cols-[minmax(0,3fr)_2.5rem_minmax(0,8fr)]">
        <div className="rounded-2xl bg-surface-subtle p-5 lg:rounded-r-none lg:p-6">
          <p className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-semibold text-secondary-foreground">{timeline.prep.label}</span>
            <span className="text-fg-tertiary">{timeline.prep.note}</span>
          </p>
          <ul className="mt-6 space-y-4 lg:mt-8 lg:space-y-6">
            {timeline.prep.items.map((item, i) => (
              <li key={item}>
                <span className="text-sm text-fg-secondary">{item}</span>
                <motion.span aria-hidden className="mt-2 block h-2.5 origin-left rounded-full bg-[linear-gradient(90deg,rgba(154,163,176,0)_0%,#b9c0ca_45%)]"
                  style={{ marginLeft: `${PREP[i]![0]}%`, width: `${PREP[i]![1]}%` }}
                  initial={{ scaleX: 0 }} animate={{ scaleX: show ? 1 : 0 }} transition={at(i * 0.16, 0.7)} />
              </li>
            ))}
          </ul>
        </div>

        {/* Break in the scale: vertical on desktop, horizontal on phones. */}
        <div aria-hidden className="relative h-10 lg:h-auto">
          <svg className="absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 40 400" preserveAspectRatio="none" fill="none">
            <path d="M0 0 H12 L4 25 L20 50 L4 75 L20 100 L4 125 L20 150 L4 175 L20 200 L4 225 L20 250 L4 275 L20 300 L4 325 L20 350 L4 375 L12 400 H0 Z" fill="#f3f4f6" />
            <motion.path d="M28 0 L20 25 L36 50 L20 75 L36 100 L20 125 L36 150 L20 175 L36 200 L20 225 L36 250 L20 275 L36 300 L20 325 L36 350 L20 375 L28 400"
              stroke="#b9c0ca" strokeWidth="1.5" vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0 }} animate={{ opacity: show ? 1 : 0 }} transition={at(1, 0.4)} />
          </svg>
          <svg className="absolute inset-x-0 top-1/2 h-4 w-full -translate-y-1/2 lg:hidden" viewBox="0 0 400 16" preserveAspectRatio="none" fill="none">
            <path d="M0 8 L20 2 L40 14 L60 2 L80 14 L100 2 L120 14 L140 2 L160 14 L180 2 L200 14 L220 2 L240 14 L260 2 L280 14 L300 2 L320 14 L340 2 L360 14 L380 2 L400 8"
              stroke="#b9c0ca" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        <div className="lg:py-6 lg:pl-3">
          <div className="grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
            {timeline.days.map((d) => <span key={d} className="text-sm text-fg-tertiary">{d}</span>)}
          </div>
          <div className="relative mt-4 pb-1">
            <div aria-hidden className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
              {timeline.days.map((d) => <span key={d} className="border-l border-weak-stroke" />)}
            </div>
            <ol className="relative space-y-5 py-3">
              {timeline.rows.map((r, i) => (
                <li key={r.title} style={{ '--x': `${pct(r.from)}%` } as CSSProperties}>
                  <motion.span className="block pl-2 text-sm font-medium text-secondary-foreground lg:ml-[var(--x)] lg:whitespace-nowrap lg:pl-0"
                    initial={{ opacity: 0 }} animate={{ opacity: show ? 1 : 0 }} transition={at(1.2 + i * 0.4, 0.4)}>
                    {r.title}
                    <span className="sr-only">, day {Math.floor(r.from)} to day {Math.min(N, Math.floor(r.to))}</span>
                  </motion.span>
                  <motion.span aria-hidden className="mt-2 block h-3.5 origin-left rounded-full bg-[linear-gradient(90deg,#709ff5_0%,#266df0_100%)]"
                    style={{ marginLeft: `${pct(r.from)}%`, width: `${pct(r.to) - pct(r.from)}%` }}
                    initial={{ scaleX: 0 }} animate={{ scaleX: show ? 1 : 0 }} transition={at(1.25 + i * 0.4, 0.8)} />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
