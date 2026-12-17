'use client'

import { useMemo } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUp, FileCode2, Filter, Inbox, MailCheck, MessageSquareText, OctagonPause, Puzzle, Send, ShieldCheck, Shuffle, Signpost, Sparkles, type LucideIcon } from 'lucide-react'
import { concepts, lua, nodes, SCRIPT, type NodeId } from '@/data/iguana-migration-page'
import { MONO } from './parts'
import { Fit } from './Fit'
import { camera, HEAD, lineRect, link, mix, mixRect, NARROW, nodeRect, PAD, ramp, route, WIDE, type Layout, type Rect } from './geometry'

/**
 * One number, t: 0 to 1 the script, 1 to 2 the build, 2 to 3 the test. Sequence.tsx plays each stretch on its own clock.
 * The conversation is a panel beside the canvas. It is never drawn as a step in the workflow.
 */
type T = MotionValue<number>
const useT = (t: T, f: (t: number) => number): MotionValue<number> => useTransform(t, f)
const SHADOW = 'drop-shadow(0px 4px 4px rgba(24,39,75,0.04)) drop-shadow(0px 2px 4px rgba(24,39,75,0.02))'
const ICONS: Record<NodeId, LucideIcon> = {
  receive: Inbox, filter: Filter, module: Puzzle, rules: Signpost, north: Shuffle, south: Shuffle, check: ShieldCheck, deliver: Send, hold: OctagonPause,
}
const LINKS: [NodeId, NodeId][] = [
  ['receive', 'filter'], ['filter', 'rules'], ['module', 'rules'], ['rules', 'north'], ['rules', 'south'],
  ['north', 'check'], ['south', 'check'], ['check', 'deliver'], ['check', 'hold'],
]
const PATH: NodeId[] = ['receive', 'filter', 'rules', 'north', 'check', 'deliver']

/** Seconds each step plays. The build is the longest: the question needs time to be read before it is answered. */
const LUA_SECONDS = [5.5, 15.5, 6.5]
const at = (seconds: number): number => 1 + seconds / LUA_SECONDS[1]!
// Beats of the build, in seconds from its start: lines lift out, the gap shows, Fethr asks, the file crosses over, work resumes.
const LIFT = at(0.8), STAGGER = at(0.2) - 1, FLY = at(1.9) - 1
const PANEL: [number, number] = [at(4.9), at(5.6)], ASK = at(6.1), ANSWER = at(9.5), HAND: [number, number] = [at(10.3), at(11.4)]
const KNOWN = HAND[1], REPLY = at(11.6), CLOSE: [number, number] = [at(14.5), at(15.1)]
const RUN: [number, number] = [2.12, 2.86]
/** Steps that need the missing rules arrive after the answer, one at a time. */
const RESUME: Partial<Record<NodeId, number>> = { rules: at(12), north: at(12.5), south: at(12.7), check: at(13.2), deliver: at(13.7), hold: at(13.85) }
const beside = (v: number): number => ramp(v, ...PANEL) * (1 - ramp(v, ...CLOSE))

/* ---------- The script ---------- */

const litAt = (k: number): number => 0.1 + k * 0.16
function CodeWindow({ t, L }: { t: T; L: Layout }): React.ReactElement {
  const c = L.code
  const opacity = useT(t, (v) => 1 - ramp(v, at(2.1), at(3.4)))
  return (
    <motion.div className="absolute overflow-hidden rounded-2xl border border-[#E6E7EA] bg-[#fff] shadow-[0px_12px_40px_rgba(24,39,75,0.08)]"
      style={{ left: c.x, top: c.y, width: c.w, height: c.h, opacity }}>
      <div className="flex items-center border-b border-[#EEEFF1] bg-[#FBFBFB] px-4 text-[13px] font-medium text-[#5C5E63]" style={{ height: HEAD }}>main.lua</div>
      <pre className={`m-0 whitespace-pre text-[#75777C] ${MONO}`} style={{ padding: `${PAD}px 18px`, fontSize: c.fs, lineHeight: `${c.lh}px` }}>
        {SCRIPT.map((l, i) => <CodeLine key={i} t={t} text={l} index={i} height={c.lh} />)}
      </pre>
    </motion.div>
  )
}
function CodeLine({ t, text, index, height }: { t: T; text: string; index: number; height: number }): React.ReactElement {
  const k = concepts.findIndex((c) => c.line === index)
  const opacity = useT(t, (v) => (k < 0 ? 0 : ramp(v, litAt(k), litAt(k) + 0.05)))
  const color = useTransform(opacity, [0, 1], ['#75777C', '#1B3F86'])
  const indent = text.length - text.trimStart().length
  // Lines that become steps really leave the script; the rest dims behind them.
  const step = nodes.findIndex((x) => x.line === index)
  const left = useT(t, (v) => (step < 0 ? 1 - 0.65 * ramp(v, 1, LIFT) : 1 - ramp(v, LIFT + step * STAGGER - 0.004, LIFT + step * STAGGER)))
  return (
    <motion.div style={{ height, opacity: left }}>
      {text.slice(0, indent)}
      <span className="relative inline-block">
        {k >= 0 && <motion.span className="absolute -inset-x-[5px] inset-y-0 rounded-[5px] bg-[#DCE8FF]" style={{ opacity }} />}
        <motion.span className="relative" style={k >= 0 ? { color } : undefined}>{text.slice(indent) || ' '}</motion.span>
      </span>
    </motion.div>
  )
}

/** What Fethr recognizes: a card beside the script, joined to its line. Phones get a compact tag on the line. */
function Concept({ t, L, k }: { t: T; L: Layout; k: number }): React.ReactElement {
  const c = concepts[k]!, wide = L === WIDE, on = litAt(k)
  const r = lineRect(L, SCRIPT[c.line]!, c.line), yLine = r.y + r.h / 2
  const opacity = useT(t, (v) => ramp(v, on + 0.04, on + 0.1) * (1 - ramp(v, 1, LIFT)))
  const pathLength = useT(t, (v) => ramp(v, on + 0.02, on + 0.09))
  const shift = useT(t, (v) => 8 * (1 - ramp(v, on + 0.04, on + 0.12)))
  if (!wide) {
    const y = yLine - 12 + [0, -10, 5, 10, 0][k]!
    return <motion.span className="absolute right-1.5 whitespace-nowrap rounded-lg bg-[#266DF0] px-2 text-[12px] font-medium leading-6 !text-[#fff] shadow-[0px_2px_8px_rgba(24,39,75,0.16)]" style={{ top: y, opacity }}>{c.label}</motion.span>
  }
  const x = 668, y = 46 + k * 110, x1 = r.x + r.w
  return (
    <>
      <svg width={L.W} height={L.H} fill="none" className="absolute inset-0"><motion.path d={`M${x1} ${yLine} C${x1 + 70} ${yLine} ${x - 60} ${y + 32} ${x} ${y + 32}`} stroke="#8DB4F9" strokeWidth="1.5" style={{ pathLength, opacity }} /></svg>
      <motion.div className="absolute rounded-xl border border-[#BFD4FB] bg-[#fff] px-3.5 py-2.5 shadow-[0px_4px_14px_rgba(24,39,75,0.07)]" style={{ left: x, top: y, width: 204, height: 64, opacity, x: shift }}>
        <span className="block text-[15px] font-semibold leading-5 text-[#245BC2]">{c.label}</span>
        <span className="mt-0.5 block whitespace-nowrap text-[13px] leading-[18px] text-[#5C5E63]">{c.detail}</span>
      </motion.div>
    </>
  )
}

/* ---------- The workflow ---------- */

function NodeCard({ t, L, index, reach }: { t: T; L: Layout; index: number; reach?: number }): React.ReactElement {
  const node = nodes[index]!, text = SCRIPT[node.line]!, Icon = ICONS[node.id], home = nodeRect(L, node.id)
  const missing = node.id === 'module', resume = RESUME[node.id]
  const from = LIFT + index * STAGGER, to = from + FLY
  const cam = camera(L, 0), src = lineRect(L, text, node.line)
  const start: Rect = { x: (src.x - cam.x) / cam.s, y: (src.y - cam.y) / cam.s, w: src.w / cam.s, h: src.h / cam.s }
  const rect = (v: number): Rect => mixRect(start, home, ramp(v, from, to))
  const x = useT(t, (v) => rect(v).x), y = useT(t, (v) => rect(v).y), width = useT(t, (v) => rect(v).w), height = useT(t, (v) => rect(v).h)
  const opacity = useT(t, (v) => ramp(v, from - 0.02, from) * (resume ? mix(1 - 0.7 * ramp(v, to - 0.02, to + 0.03), 1, ramp(v, resume, resume + 0.03)) : 1))
  const radius = useT(t, (v) => mix(5, 12, ramp(v, from, to)))
  const code = useT(t, (v) => 1 - ramp(v, from + 0.05, from + 0.09)), body = useT(t, (v) => ramp(v, from + 0.085, to))
  const gap = useT(t, (v) => (missing ? ramp(v, to - 0.02, to + 0.02) * (1 - ramp(v, KNOWN, KNOWN + 0.02)) : 0))
  const known = useT(t, (v) => 1 - (missing ? ramp(v, to - 0.02, to + 0.02) * (1 - ramp(v, KNOWN, KNOWN + 0.02)) : 0))
  const wait = useT(t, (v) => (missing && v > PANEL[0] - 0.05 && v < KNOWN ? 0.5 - 0.5 * Math.cos((v - PANEL[0] + 0.05) * LUA_SECONDS[1]! * 3.6) : 0))
  const glow = useT(t, (v) => { const a = missing ? KNOWN : resume; return a ? ramp(v, a, a + 0.02) * (1 - ramp(v, a + 0.07, a + 0.13)) : 0 })
  const green = useT(t, (v) => (reach === undefined ? 0 : ramp(v, RUN[0] + reach * (RUN[1] - RUN[0]), RUN[0] + reach * (RUN[1] - RUN[0]) + 0.03)))
  return (
    <motion.div className="absolute left-0 top-0" style={{ x, y, width, height, opacity }}>
      {missing && <motion.span className="absolute -inset-1.5 rounded-[17px] bg-[#E9A23B]/30" style={{ opacity: wait }} />}
      <motion.span className="absolute -inset-1.5 rounded-[17px] bg-[#266DF0]/25" style={{ opacity: glow }} />
      <motion.div className="absolute inset-0 overflow-hidden border border-[#D6E5FF] bg-[#fff]" style={{ borderRadius: radius, filter: SHADOW }}>
        <motion.span className={`absolute inset-0 flex items-center whitespace-pre bg-[#DCE8FF] px-1 text-[#1B3F86] ${MONO}`} style={{ opacity: code, fontSize: L.code.fs }}>{text.trim()}</motion.span>
        <motion.span className="absolute inset-0 rounded-[11px] border-2 border-dashed border-[#E9A23B] bg-[#FFFAF0]" style={{ opacity: gap }} />
        <motion.span className="absolute inset-0 rounded-[11px] border-2 border-[#266DF0]" style={{ opacity: glow }} />
        <motion.span className="absolute inset-0 rounded-[11px] border-[1.5px] border-[#0FC27B]" style={{ opacity: green }} />
        <motion.span className="absolute left-0 top-0 flex flex-col justify-center px-3" style={{ opacity: body, width: home.w - 2, height: home.h - 2 }}>
          <span className="flex items-center gap-2">
            <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border border-[#D6E5FF] bg-[#E5EEFF] text-[#407FF2]"><Icon size={13} strokeWidth={1.8} /></span>
            <span className="whitespace-nowrap font-medium leading-5 tracking-[-0.02em] text-[#232529]" style={{ fontSize: L === WIDE ? 15 : 13 }}>{node.title}</span>
          </span>
          <span className="relative mt-1 block whitespace-nowrap text-[12px] leading-4 text-[#5C5E63]">
            <motion.span style={{ opacity: known }}>{node.detail}</motion.span>
            {missing && <motion.span className="absolute inset-0 font-medium text-[#9A5B00]" style={{ opacity: gap }}>{lua.missing}</motion.span>}
          </span>
        </motion.span>
      </motion.div>
    </motion.div>
  )
}
function Connector({ t, d, to, from }: { t: T; d: string; from: NodeId; to: NodeId }): React.ReactElement {
  const start = from === 'receive' ? 1.25 : (RESUME[to] ?? KNOWN) - 0.02
  const pathLength = useT(t, (v) => ramp(v, start, start + 0.04)), opacity = useT(t, (v) => (v > start ? 1 : 0))
  return <motion.path d={d} stroke="#C5CAD3" strokeWidth="1.25" strokeLinecap="round" style={{ pathLength, opacity }} />
}

function Workflow({ t, L }: { t: T; L: Layout }): React.ReactElement {
  const a = useMemo(() => route(L, PATH), [L])
  const p = (v: number): number => (v - RUN[0]) / (RUN[1] - RUN[0])
  const x = useT(t, (v) => camera(L, beside(v)).x), y = useT(t, (v) => camera(L, beside(v)).y), scale = useT(t, (v) => camera(L, beside(v)).s)
  const drawn = useT(t, (v) => Math.min(1, Math.max(0, p(v)))), drawnOn = useT(t, (v) => (v > RUN[0] ? 1 : 0))
  const mx = useT(t, (v) => a.at(p(v))[0]), my = useT(t, (v) => a.at(p(v))[1])
  const message = useT(t, (v) => ramp(v, 2.03, 2.08)), arrived = useT(t, (v) => ramp(v, RUN[1] - 0.02, RUN[1] + 0.01))
  return (
    <motion.div className="absolute inset-0" style={{ x, y, scale, transformOrigin: '0 0' }}>
      <svg width={L.W} height={L.H} fill="none" className="absolute inset-0 overflow-visible">
        {LINKS.map(([f, to]) => <Connector key={f + to} t={t} d={link(L, f, to)} from={f} to={to} />)}
        <motion.path d={a.d} stroke="#0FC27B" strokeWidth="2" style={{ pathLength: drawn, opacity: drawnOn }} />
      </svg>
      {/* Behind the steps, so it passes through them. */}
      <motion.div className="absolute left-0 top-0" style={{ x: mx, y: my, opacity: message }}>
        <span className="absolute flex h-7 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#0FC27B] bg-[#EFFCF3] px-3 text-[13px] font-medium text-[#0B7A4E]">
          <MailCheck size={14} strokeWidth={2} />
          <span className="relative">{lua.message}<motion.span className="absolute inset-0 bg-[#EFFCF3] text-center" style={{ opacity: arrived }}>{lua.output}</motion.span></span>
        </span>
      </motion.div>
      {nodes.map((n, i) => <NodeCard key={n.id} t={t} L={L} index={i} reach={a.reach[n.id]} />)}
    </motion.div>
  )
}

/** Says what state the draft is in. Sits on the canvas, outside the workflow. */
function Status({ t }: { t: T }): React.ReactElement {
  const on = [
    useT(t, (v) => ramp(v, 1.2, 1.25) * (1 - ramp(v, PANEL[0], PANEL[0] + 0.02)) + ramp(v, KNOWN + 0.02, KNOWN + 0.04) * (1 - ramp(v, CLOSE[0], CLOSE[0] + 0.03))),
    useT(t, (v) => ramp(v, PANEL[0], PANEL[0] + 0.02) * (1 - ramp(v, KNOWN, KNOWN + 0.02))),
    useT(t, (v) => ramp(v, CLOSE[0] + 0.02, CLOSE[0] + 0.05)),
  ]
  const tone = ['border-[#D6E5FF] bg-[#F5F8FF] text-[#245BC2]', 'border-[#F3D6A4] bg-[#FFFAF0] text-[#9A5B00]', 'border-[#C7F4D3] bg-[#EFFCF3] text-[#0B7A4E]']
  return <>{lua.draft.map((s, i) => <motion.span key={s} className={`absolute left-1 top-0 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium leading-[26px] ${tone[i]}`} style={{ opacity: on[i] }}>{s}</motion.span>)}</>
}

/* ---------- The conversation ---------- */

function Turn({ t, from, children, className }: { t: T; from: number; children: React.ReactNode; className: string }): React.ReactElement {
  const opacity = useT(t, (v) => ramp(v, from, from + 0.02)), y = useT(t, (v) => 10 * (1 - ramp(v, from, from + 0.03)))
  return <motion.div className={className} style={{ opacity, y }}>{children}</motion.div>
}
function Conversation({ t, L }: { t: T; L: Layout }): React.ReactElement {
  const r = L.panel, wide = L === WIDE
  const opacity = useT(t, (v) => (beside(v) > 0.01 ? Math.min(1, beside(v) * 2) : 0))
  const x = useT(t, (v) => (wide ? (1 - beside(v)) * 90 : 0)), y = useT(t, (v) => (wide ? 0 : (1 - beside(v)) * 90))
  const dots = useT(t, (v) => ramp(v, PANEL[1], PANEL[1] + 0.01) * (1 - ramp(v, ASK, ASK + 0.01)))
  return (
    <motion.div className="absolute flex flex-col overflow-hidden rounded-2xl border border-[#D9DCE2] bg-[#fff] shadow-[0px_18px_50px_rgba(24,39,75,0.16)]" style={{ left: r.x, top: r.y, width: r.w, height: r.h, opacity, x, y }}>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-[#EEEFF1] bg-[#FBFBFB] px-4 text-[14px] font-semibold text-[#232529]"><MessageSquareText size={15} strokeWidth={1.9} className="text-[#266DF0]" />{lua.chat.title}</div>
      <div className={`relative flex flex-1 flex-col ${wide ? 'gap-5 p-4' : 'gap-3 p-3.5'}`}>
        <motion.span className="absolute left-4 top-4 flex gap-1" style={{ opacity: dots }}>{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#8DB4F9]" />)}</motion.span>
        <Turn t={t} from={ASK} className="flex gap-2.5 text-[14.5px] leading-[21px] text-[#232529]"><Spark />{lua.chat.ask}</Turn>
        <Turn t={t} from={ANSWER} className="ml-auto flex flex-col items-end gap-2 rounded-2xl rounded-br-md bg-[#EEF1F5] px-3.5 py-2.5 text-[14.5px] leading-5 text-[#232529]">
          {lua.chat.you}
          <span className={`flex items-center gap-1.5 rounded-lg border border-[#D9DCE2] bg-[#fff] px-2.5 py-1.5 text-[13px] ${MONO}`}><FileCode2 size={14} className="text-[#266DF0]" />{lua.chat.file}</span>
        </Turn>
        <Turn t={t} from={REPLY} className="flex gap-2.5 text-[14.5px] leading-[21px] text-[#232529]"><Spark />{lua.chat.reply}</Turn>
      </div>
      <div className="m-3 mt-0 flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#D9DCE2] px-3 text-[14px] text-[#75777C]">
        {lua.chat.field}<span className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg bg-[#266DF0] !text-[#fff]"><ArrowUp size={15} strokeWidth={2.2} /></span>
      </div>
    </motion.div>
  )
}
/** The module crosses from the conversation to the step that needed it. */
function Handover({ t, L }: { t: T; L: Layout }): React.ReactElement {
  const wide = L === WIDE, to = nodeRect(L, 'module'), a: [number, number] = wide ? [768, 262] : [282, 462], b: [number, number] = [to.x + to.w / 2, to.y + to.h / 2]
  const p = (v: number): number => ramp(v, ...HAND)
  const x = useT(t, (v) => mix(a[0], b[0], p(v))), y = useT(t, (v) => mix(a[1], b[1], p(v)) - Math.sin(p(v) * Math.PI) * 26)
  const opacity = useT(t, (v) => ramp(v, HAND[0] - 0.012, HAND[0]) * (1 - ramp(v, HAND[1] - 0.006, HAND[1] + 0.012)))
  return (
    <motion.div className="absolute left-0 top-0" style={{ x, y, opacity }}>
      <span className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-lg border-2 border-[#266DF0] bg-[#fff] px-2.5 py-1.5 text-[13px] text-[#232529] shadow-[0px_8px_24px_rgba(38,109,240,0.28)] ${MONO}`}><FileCode2 size={14} className="text-[#266DF0]" />{lua.chat.file}</span>
    </motion.div>
  )
}
const Spark = (): React.ReactElement => <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center text-[#266DF0]"><Sparkles size={16} strokeWidth={1.9} /></span>

export function LuaStage({ t, narrow = false }: { t: T; narrow?: boolean }): React.ReactElement {
  const L = narrow ? NARROW : WIDE
  const grid = useT(t, (v) => ramp(v, LIFT, 1.2))
  return (
    <Fit W={L.W} H={L.H}>
      <motion.div className="absolute -inset-3 text-[#D1D3D6]" style={{ opacity: grid, backgroundImage: 'radial-gradient(currentColor 0.8px, transparent 1px)', backgroundSize: '12px 12px', maskImage: 'radial-gradient(closest-side, #000 60%, transparent)', WebkitMaskImage: 'radial-gradient(closest-side, #000 60%, transparent)' }} />
      <CodeWindow t={t} L={L} />
      {concepts.map((c, k) => <Concept key={c.label} t={t} L={L} k={k} />)}
      <Workflow t={t} L={L} />
      <Status t={t} />
      <Conversation t={t} L={L} />
      <Handover t={t} L={L} />
    </Fit>
  )
}
