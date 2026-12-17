'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Filter, Inbox, Send, Shuffle, Signpost, type LucideIcon } from 'lucide-react'
import { hero, nodes, SCRIPT, type NodeId } from '@/data/iguana-migration-page'
import { MONO } from './parts'
import { useStill } from './useStill'

const STEPS: [NodeId, LucideIcon, string][] = [
  ['receive', Inbox, 'Receive messages'], ['filter', Filter, 'Filter by type'], ['rules', Signpost, 'Apply partner rules'], ['north', Shuffle, 'Map fields'], ['deliver', Send, 'Deliver'],
]
const FROM = 4, TO = 24 // lines of the script in view
const EASE = [0.4, 0, 0.2, 1] as const
type Size = { W: number; H: number; code: number; fs: number; lh: number; node: number; nh: number; gap: number; text: string }
const WIDE: Size = { W: 640, H: 456, code: 330, fs: 11, lh: 19.4, node: 212, nh: 58, gap: 24, text: 'text-[15px]' }
const NARROW: Size = { W: 360, H: 330, code: 150, fs: 8.5, lh: 13.6, node: 160, nh: 42, gap: 18, text: 'text-[12px]' }

/** Hero: script on the left, the workflow it informs on the right. Plays once, then rests on the whole picture. */
function Drawing({ s, still }: { s: Size; still: boolean }): React.ReactElement {
  const head = s === WIDE ? 34 : 26, pad = s === WIDE ? 12 : 8
  const x2 = s.W - s.node, top = head + (s.H - head - (5 * s.nh + 4 * s.gap)) / 2
  const lineY = (i: number): number => head + pad + (i - FROM + 0.5) * s.lh
  const nodeY = (i: number): number => top + i * (s.nh + s.gap)
  const go = (delay: number, duration = 0.45) => (still ? { duration: 0 } : { delay, duration, ease: EASE })
  const lines = STEPS.map(([id]) => nodes.find((n) => n.id === id)!.line)
  return (
    <svg viewBox={`0 0 ${s.W} ${s.H}`} className="block h-auto w-full overflow-visible" aria-hidden>
      <foreignObject x={0} y={0} width={s.code} height={s.H} className="overflow-visible">
        <div className="relative h-full overflow-hidden rounded-2xl border border-[#E6E7EA] bg-[#fff] shadow-[0px_12px_40px_rgba(24,39,75,0.08)]">
          <div className="flex items-center border-b border-[#EEEFF1] bg-[#FBFBFB] px-3 font-medium text-[#5C5E63]" style={{ height: head, fontSize: s === WIDE ? 13 : 11 }}>{hero.from}</div>
          <pre className={`m-0 whitespace-pre text-[#9A9CA1] ${MONO}`} style={{ padding: `${pad}px 12px`, fontSize: s.fs, lineHeight: `${s.lh}px` }}>
            {SCRIPT.slice(FROM, TO + 1).map((l, i) => {
              const k = lines.indexOf(i + FROM)
              return (
                <div key={i} className="relative" style={{ height: s.lh }}>
                  {k >= 0 && <motion.span className="absolute inset-y-0 -left-1 -right-3 rounded-l bg-[#E5EEFF]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={go(0.5 + k * 0.42, 0.3)} />}
                  <span className={`relative ${k >= 0 ? 'text-[#232529]' : ''}`}>{l || ' '}</span>
                </div>
              )
            })}
          </pre>
        </div>
      </foreignObject>
      {STEPS.map(([id], i) => {
        const y1 = lineY(lines[i]!), y2 = nodeY(i) + s.nh / 2, mid = (s.code + x2) / 2
        return (
          <g key={id} fill="none" strokeLinecap="round">
            {i > 0 && <path d={`M${x2 + s.node / 2} ${nodeY(i) - s.gap} V${nodeY(i)}`} stroke="#C5CAD3" />}
            {i > 0 && <motion.path d={`M${x2 + s.node / 2} ${nodeY(i) - s.gap} V${nodeY(i)}`} stroke="#54D490" strokeWidth={1.75} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={go(2.9 + i * 0.22, 0.22)} />}
            <motion.path d={`M${s.code} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`} stroke="#8DB4F9" strokeWidth={1.5} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={go(0.62 + i * 0.42)} />
            <motion.circle cx={s.code} cy={y1} r={3} fill="#266DF0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={go(0.6 + i * 0.42, 0.2)} />
          </g>
        )
      })}
      {STEPS.map(([id, Icon, title], i) => (
        <foreignObject key={id} x={x2} y={nodeY(i)} width={s.node} height={s.nh} className="overflow-visible">
          <motion.div className={`relative flex h-full items-center gap-2.5 rounded-xl border border-[#E6E7EA] bg-[#fff] px-3 font-medium tracking-[-0.02em] text-[#232529] shadow-[0px_4px_8px_rgba(24,39,75,0.05)] ${s.text}`}
            initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={go(0.9 + i * 0.42, 0.35)}>
            <motion.span className="absolute -inset-px rounded-xl border-[1.5px] border-[#0FC27B]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={go(2.9 + i * 0.22, 0.25)} />
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#D6E5FF] bg-[#E5EEFF] text-[#407FF2]"><Icon size={14} strokeWidth={1.8} /></span>
            <span className="whitespace-nowrap">{title}</span>
          </motion.div>
        </foreignObject>
      ))}
    </svg>
  )
}

export function HeroTeaser(): React.ReactElement {
  const still = useStill()
  // Remount once the motion preference is known, so reduced motion lands on the finished picture.
  const [key, setKey] = useState(0)
  useEffect(() => { if (still) setKey(1) }, [still])
  return (
    <figure key={key}>
      <span className="sr-only">Highlighted lines of a Lua script connect to the steps of a workflow: receive messages, filter by type, apply partner rules, map fields and deliver.</span>
      <div className="hidden sm:block"><Drawing s={WIDE} still={still} /></div>
      <div className="sm:hidden"><Drawing s={NARROW} still={still} /></div>
    </figure>
  )
}
