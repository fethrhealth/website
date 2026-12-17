import type { NodeId } from '@/data/iguana-migration-page'

export type Rect = { x: number; y: number; w: number; h: number }
export type Layout = {
  W: number; H: number; card: [number, number]
  at: Record<NodeId, [number, number]> // centre x, top y
  code: { x: number; y: number; w: number; h: number; fs: number; lh: number }
  /** Middle of the workflow, its zoom when it has the stage to itself, and where it sits beside the conversation. */
  mid: [number, number]; zoom: number; aside: [number, number]
  panel: Rect
}
const rows = (top: number, pitch: number) => (r: number): number => top + r * pitch
const w = rows(36, 88), n = rows(34, 78)

export const WIDE: Layout = {
  W: 880, H: 620, card: [192, 62],
  at: {
    receive: [360, w(0)], filter: [360, w(1)], module: [104, w(2)], rules: [360, w(2)],
    north: [246, w(3)], south: [474, w(3)], check: [360, w(4)], deliver: [246, w(5)], hold: [474, w(5)],
  },
  code: { x: 24, y: 4, w: 590, h: 612, fs: 12.6, lh: 19.4 },
  mid: [289, 300], zoom: 1.08, aside: [289, 300],
  panel: { x: 594, y: 18, w: 280, h: 584 },
}
export const NARROW: Layout = {
  W: 360, H: 600, card: [168, 56],
  at: {
    receive: [180, n(0)], filter: [180, n(1)], module: [86, n(2)], rules: [180, n(3)],
    north: [86, n(4)], south: [274, n(4)], check: [180, n(5)], deliver: [86, n(6)], hold: [274, n(6)],
  },
  code: { x: 0, y: 8, w: 360, h: 584, fs: 10.8, lh: 18.4 },
  mid: [180, 300], zoom: 1, aside: [180, 300],
  panel: { x: 0, y: 262, w: 360, h: 338 },
}

export const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => v * v * (3 - 2 * v)
/** 0 before `a`, 1 after `b`, eased between. */
export const ramp = (t: number, a: number, b: number): number => smooth(clamp((t - a) / (b - a)))
export const mix = (a: number, b: number, p: number): number => a + (b - a) * p
export const mixRect = (a: Rect, b: Rect, p: number): Rect => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) })

export const HEAD = 38, PAD = 12
export function nodeRect(L: Layout, id: NodeId): Rect {
  const [cx, y] = L.at[id]
  return { x: cx - L.card[0] / 2, y, w: L.card[0], h: L.card[1] }
}
/** Where a line of code sits on the stage. */
export function lineRect(L: Layout, text: string, index: number): Rect {
  const c = L.code, cw = c.fs * 0.6021, indent = text.length - text.trimStart().length
  const x = c.x + 18 + indent * cw - 5
  return { x, y: c.y + HEAD + PAD + index * c.lh, w: Math.min(text.trim().length * cw + 10, c.x + c.w - x - 6), h: c.lh }
}
/** Workflow position: p = 0 alone and centred, p = 1 beside the conversation. */
export function camera(L: Layout, p: number): { x: number; y: number; s: number } {
  const s = mix(L.zoom, 1, p)
  return { s, x: mix(L.W / 2, L.aside[0], p) - L.mid[0] * s, y: mix(L.H / 2, L.aside[1], p) - L.mid[1] * s }
}

/** Rounded connector between two steps, as on the homepage. */
export function link(L: Layout, from: NodeId, to: NodeId): string {
  const a = nodeRect(L, from), b = nodeRect(L, to)
  if (a.y === b.y) return `M${a.x + a.w} ${a.y + a.h / 2} H${b.x}`
  return `M${a.x + a.w / 2} ${a.y + a.h} ${bend(a.x + a.w / 2, b.x + b.w / 2, a.y + a.h, b.y)}`
}
function bend(x1: number, x2: number, y1: number, y2: number): string {
  if (x1 === x2) return `V${y2}`
  const my = y2 - Math.min(13, (y2 - y1) / 2), s = x2 > x1 ? 1 : -1, r = 10
  return `V${my - r} Q${x1} ${my} ${x1 + s * r} ${my} H${x2 - s * r} Q${x2} ${my} ${x2} ${my + r} V${y2}`
}
/** One line from above the first step, through each step, to just below the last. */
export function route(L: Layout, ids: NodeId[]): { d: string; at: (p: number) => [number, number]; reach: Partial<Record<NodeId, number>> } {
  const pts: [number, number][] = [], tops: [NodeId, number][] = []
  let d = '', len = 0
  const push = (x: number, y: number): void => {
    const last = pts[pts.length - 1]
    if (last) len += Math.abs(x - last[0]) + Math.abs(y - last[1])
    pts.push([x, y])
  }
  ids.forEach((id, i) => {
    const r = nodeRect(L, id), x = r.x + r.w / 2
    if (i === 0) { push(x, r.y - 16); d = `M${x} ${r.y - 16} V${r.y}` }
    else {
      const p = nodeRect(L, ids[i - 1]!), px = p.x + p.w / 2, py = p.y + p.h
      d += ` ${bend(px, x, py, r.y)}`
      if (px !== x) { const my = r.y - Math.min(13, (r.y - py) / 2); push(px, my); push(x, my) }
    }
    push(x, r.y); tops.push([id, len]); push(x, r.y + r.h); d += ` V${r.y + r.h}`
    if (i === ids.length - 1) { push(x, r.y + r.h + 20); d += ` V${r.y + r.h + 20}` }
  })
  const total = len
  return {
    d,
    reach: Object.fromEntries(tops.map(([id, l]) => [id, l / total])),
    at: (p) => {
      let left = clamp(p) * total
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!, b = pts[i]!, seg = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])
        if (left <= seg) return [mix(a[0], b[0], seg ? left / seg : 0), mix(a[1], b[1], seg ? left / seg : 0)]
        left -= seg
      }
      return pts[pts.length - 1]!
    },
  }
}
