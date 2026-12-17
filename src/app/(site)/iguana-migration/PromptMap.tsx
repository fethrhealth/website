'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import {
  ArrowUp, BookOpen, CalendarCheck, Clock, Database, Download, FileText, Pause, Play, Reply, Search, Send,
  ShieldCheck, Shuffle, Sparkles, UserCheck, Users, Webhook, type LucideIcon,
} from 'lucide-react'
import { beyond } from '@/data/iguana-migration-page'
import { FOCUS } from './parts'
import { useStill } from './useStill'
import css from './prompt.module.css'

const ICONS: Record<string, LucideIcon> = {
  clock: Clock, file: FileText, webhook: Webhook, download: Download, read: BookOpen, user: UserCheck,
  map: Shuffle, ai: Sparkles, search: Search, check: ShieldCheck, people: Users, confirm: CalendarCheck, send: Send, database: Database, reply: Reply,
}
const W = 272, H = 66, GX = 38, GY = 26
const MAP_W = 3 * W + 2 * GX, MAP_H = 5 * H + 4 * GY
const cx = (c: number): number => c * (W + GX) + W / 2, top = (r: number): number => r * (H + GY)
function link(r: number, from: number, to: number): string {
  const x1 = cx(from), x2 = cx(to), y1 = top(r) + H, y2 = top(r + 1), my = (y1 + y2) / 2
  if (x1 === x2) return `M${x1} ${y1} V${y2}`
  const s = x2 > x1 ? 1 : -1, q = 12
  return `M${x1} ${y1} V${my - q} Q${x1} ${my} ${x1 + s * q} ${my} H${x2 - s * q} Q${x2} ${my} ${x2} ${my + q} V${y2}`
}
const LINKS = [...new Set(beyond.projects.flatMap((p) => p.path.slice(1).map((c, r) => link(r, p.path[r]!, c))))]
const TYPE = 34, SEND = 550, STEP = 620, HOLD = 6000 // ms: per character, the click, per step, on the finished workflow

/**
 * A request is typed, sent, and becomes a workflow. `typed` counts characters, `lit` counts steps.
 * Examples cycle until someone picks one or pauses. Reduced motion shows each finished workflow at once.
 */
export function PromptMap(): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.35 }), still = useStill()
  const [index, setIndex] = useState(0), [take, setTake] = useState(0)
  const [typed, setTyped] = useState(0), [sent, setSent] = useState(false), [lit, setLit] = useState(0)
  const [cycle, setCycle] = useState(true)
  const project = beyond.projects[index]!, full = project.prompt.length
  const done = lit === 5

  useEffect(() => {
    if (still) { setTyped(full); setSent(false); setLit(5); return undefined }
    if (!inView) return undefined
    let timer = 0, n = 0, step = 0
    setTyped(0); setSent(false); setLit(0)
    const build = (): void => { setSent(false); step += 1; setLit(step); if (step < 5) timer = window.setTimeout(build, STEP) }
    const type = (): void => {
      n += 1
      setTyped(n)
      if (n < full) timer = window.setTimeout(type, TYPE)
      else timer = window.setTimeout(() => { setSent(true); timer = window.setTimeout(build, SEND) }, 450)
    }
    timer = window.setTimeout(type, 450)
    return () => window.clearTimeout(timer)
  }, [index, take, inView, still, full])

  useEffect(() => {
    if (!done || !cycle || still || !inView) return undefined
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % beyond.projects.length), HOLD)
    return () => window.clearTimeout(timer)
  }, [done, cycle, still, inView])

  const pick = (i: number): void => { setCycle(false); setIndex(i); setTake((v) => v + 1) }

  return (
    <div ref={ref} className="mt-10">
     <div className={css.prompt}>
       <Sparkles size={20} strokeWidth={1.9} className="mt-[5px] shrink-0 text-[#266DF0]" aria-hidden />
       <p className={css.text}>
         <span className="sr-only">{project.prompt}</span>
         {/* The whole request holds the space, so the field never changes height while typing. */}
         <span aria-hidden className="invisible">{project.prompt}</span>
         <span aria-hidden className="absolute inset-0">{project.prompt.slice(0, typed)}{!still && !sent && lit === 0 && <span className={css.caret} />}</span>
       </p>
       <span aria-hidden data-on={typed === full} data-press={sent} className={css.send}><ArrowUp size={19} strokeWidth={2.3} /></span>
     </div>
      <div className={css.grid}>
        <div className={css.side}>
          <div role="group" aria-label="Choose a request" className={css.list}>
            {beyond.projects.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={i === index} onClick={() => pick(i)} className={`${css.item} ${FOCUS}`}>{p.label}</button>
            ))}
          </div>
          {!still && (
            <button type="button" onClick={() => setCycle((v) => !v)} className={`mt-3 inline-flex min-h-11 items-center gap-1.5 self-start rounded text-sm text-fg-tertiary hover:text-secondary-foreground lg:pl-4 ${FOCUS}`}>
              {cycle ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}{cycle ? 'Pause examples' : 'Resume examples'}
            </button>
          )}
        </div>

        <div className={css.canvas}>
          <p className="sr-only">{project.details.join(', then ')}.</p>
          <p aria-hidden className={css.state} data-on={lit > 0} data-done={done}>{beyond.draft[done ? 1 : 0]}</p>
          <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-hidden className="relative block h-auto w-full overflow-visible" fill="none">
            {LINKS.map((d) => <path key={d} d={d} stroke="#D9DCE1" strokeWidth="1.25" />)}
            <g key={project.id + take}>
              {project.path.slice(1).map((c, r) => <path key={r} d={link(r, project.path[r]!, c)} pathLength={1} data-on={lit > r + 1} className={css.wire} />)}
            </g>
            {beyond.map.flatMap((row, r) => row.map((node, c) => {
              const mine = project.path[r] === c, on = mine && lit > r, Icon = ICONS[node.icon]!
              return (
                <foreignObject key={node.title} x={c * (W + GX)} y={top(r)} width={W} height={H} className="overflow-visible">
                  <div data-on={on} className={css.node}>
                    <span className={css.nodeTitle}><span className={css.icon}><Icon size={14} strokeWidth={1.8} /></span>{node.title}</span>
                    <span className={css.nodeText}>{on ? project.details[r] : node.detail}</span>
                  </div>
                </foreignObject>
              )
            }))}
          </svg>
        </div>

        {/* Phones and small tablets: only this request's steps, stacked. */}
        <ol className={css.stack} data-demo>
          {project.path.map((c, r) => {
            const node = beyond.map[r]![c]!, Icon = ICONS[node.icon]!
            return (
              <li key={r} data-on={lit > r}>
                <span className={css.icon}><Icon size={16} strokeWidth={1.8} aria-hidden /></span>
                <span><b>{node.title}</b>{project.details[r]}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
