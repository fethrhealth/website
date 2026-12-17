'use client'

import type { ReactNode } from 'react'
import Image, { type StaticImageData } from 'next/image'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { control } from '@/data/iguana-migration-page'
import app from './shots/app-ask.webp'
import editor from './shots/editor.webp'
import messages from './shots/messages.webp'
import staged from './shots/app-staged.webp'
import { Fit } from './Fit'
import { mix, ramp } from './geometry'
import { Results } from './Results'

/**
 * Real captures of one QA flow, demo/census_adt_native, seen through one frame. The camera goes to one thing at a time: it moves,
 * the rest of the screen dims, and a short label says what to look at. Views and boxes are in the capture's own pixels.
 * Step 3 is the page's own summary of the test messages, drawn so that it can't be mistaken for a product screen.
 */
type T = MotionValue<number>
type View = [x: number, y: number, w: number]
type Box = [x: number, y: number, w: number, h: number]
/** The camera arrives at `t` after travelling for `d`. */
type Key = { t: number; d?: number; wide: View; narrow: View }
const FRAME = { wide: [880, 560], narrow: [360, 380] } as const
const during = (v: number, a: number, b: number): number => ramp(v, a, a + 0.05) * (1 - ramp(v, b, b + 0.05))

function Shot({ t, src, narrow, keys, from, to, children }: { t: T; src: StaticImageData; narrow: boolean; keys: Key[]; from: number; to: number; children?: ReactNode }): React.ReactElement {
  const W = FRAME[narrow ? 'narrow' : 'wide'][0]
  const view = (v: number): View => keys.reduce<View>((at, k, i) => {
    const next = narrow ? k.narrow : k.wide
    if (i === 0) return next
    const p = ramp(v, k.t - (k.d ?? 0.16), k.t)
    return [mix(at[0], next[0], p), mix(at[1], next[1], p), mix(at[2], next[2], p)]
  }, [0, 0, 1])
  const scale = useTransform(t, (v) => W / view(v)[2])
  const x = useTransform(t, (v) => (-view(v)[0] * W) / view(v)[2]), y = useTransform(t, (v) => (-view(v)[1] * W) / view(v)[2])
  const opacity = useTransform(t, (v) => (from <= 0 ? 1 : ramp(v, from, from + 0.07)) * (1 - ramp(v, to, to + 0.07)))
  return (
    <motion.div className="absolute inset-0 bg-[#fff]" style={{ opacity }}>
      <motion.div className="absolute left-0 top-0" style={{ width: src.width, height: src.height, x, y, scale, transformOrigin: '0 0' }}>
        <Image src={src} alt="" sizes="(min-width: 1024px) 1600px, 100vw" className="h-full w-full max-w-none" />
        {children}
      </motion.div>
    </motion.div>
  )
}
/** Outlines one part and dims the rest. */
function Spot({ t, box, from, to = 99, dim = true }: { t: T; box: Box; from: number; to?: number; dim?: boolean }): React.ReactElement {
  const opacity = useTransform(t, (v) => during(v, from, to))
  return <motion.span className="absolute rounded-2xl border-[5px] border-[#266DF0]" style={{ left: box[0], top: box[1], width: box[2], height: box[3], opacity, boxShadow: dim ? '0 0 0 4000px rgba(20,28,44,0.3)' : undefined }} />
}
function Mark({ t, at, box, tone }: { t: T; at: number; box: Box; tone: 'blue' | 'green' }): React.ReactElement {
  const opacity = useTransform(t, (v) => ramp(v, at, at + 0.06))
  return <motion.span className={`absolute rounded-md ${tone === 'blue' ? 'bg-[#266DF0]/25' : 'bg-[#0FC27B]/30'}`} style={{ left: box[0], top: box[1], width: box[2], height: box[3], opacity }} />
}
function Cover({ t, at, box }: { t: T; at: number; box: Box }): React.ReactElement {
  const opacity = useTransform(t, (v) => 1 - ramp(v, at, at + 0.1))
  return <motion.span className="absolute bg-[#fff]" style={{ left: box[0], top: box[1], width: box[2], height: box[3], opacity }} />
}
/** Bottom left, or bottom right where the left side holds the text to read. */
function Label({ t, from, to, narrow, right = false, children }: { t: T; from: number; to: number; narrow: boolean; right?: boolean; children: string }): React.ReactElement {
  const opacity = useTransform(t, (v) => during(v, from, to)), y = useTransform(t, (v) => 8 * (1 - ramp(v, from, from + 0.06)))
  return <motion.span className={`absolute whitespace-nowrap rounded-[10px] bg-[#266DF0] font-medium !text-[#fff] shadow-[0px_6px_20px_rgba(24,39,75,0.28)] ${narrow ? `bottom-3 ${right ? 'right-3' : 'left-3'} px-3 text-[13px] leading-8` : `bottom-5 ${right ? 'right-5' : 'left-5'} px-4 text-[17px] leading-10`}`} style={{ opacity, y }}>{children}</motion.span>
}
// Monospace text in the messages capture: 18.06px per character from x = 66.
const text = (line: number, from: number, chars: number): Box => [64 + from * 18.06, line - 22, chars * 18.06 + 4, 44]

export function ProductStage({ t, narrow = false }: { t: T; narrow?: boolean }): React.ReactElement {
  const [W, H] = FRAME[narrow ? 'narrow' : 'wide']
  const s = { t, narrow }, l = control.labels
  return (
    <Fit W={W} H={H}>
      <div className="absolute inset-0 overflow-hidden rounded-2xl border border-[#E0E2E7] bg-[#fff] shadow-[0px_16px_50px_rgba(24,39,75,0.12)]">
        <Shot {...s} src={app} from={0} to={0.33} keys={[{ t: 0, wide: [342, 0, 2058], narrow: [342, 60, 1300] }, { t: 0.26, d: 0.16, wide: [560, 560, 860], narrow: [720, 560, 510] }]}>
          <Spot t={t} from={0.1} to={0.36} box={[774, 764, 400, 130]} />
        </Shot>
        <Shot {...s} src={editor} from={0.31} to={1} keys={[{ t: 0.31, wide: [0, 0, 2070], narrow: [430, 0, 1240] }, { t: 0.56, wide: [560, 110, 1260], narrow: [590, 60, 1200] }, { t: 0.82, wide: [560, 440, 1260], narrow: [604, 400, 1200] }]}>
          <Spot t={t} from={0.5} to={0.66} box={[592, 178, 1192, 218]} />
          <Spot t={t} from={0.8} box={[628, 680, 1152, 324]} />
        </Shot>
        <Shot {...s} src={messages} from={1} to={2} keys={[{ t: 1, wide: [0, 0, 1330], narrow: [0, 0, 1000] }, { t: 1.5, wide: [0, 134, 1330], narrow: [0, 20, 1000] }, { t: 1.86, wide: [0, 0, 1545], narrow: [0, 0, 1000] }]}>
          <Mark t={t} at={1.14} box={text(254, 20, 7)} tone="blue" /><Mark t={t} at={1.14} box={text(350, 7, 28)} tone="blue" />
          <Cover t={t} at={1.42} box={[0, 480, 1560, 500]} />
          <Mark t={t} at={1.58} box={text(744, 20, 12)} tone="green" /><Mark t={t} at={1.58} box={text(840, 7, 12)} tone="green" />
        </Shot>
        <Results t={t} narrow={narrow} />
        <Shot {...s} src={staged} from={3} to={99} keys={[{ t: 3, wide: [342, 0, 2058], narrow: [1000, 0, 1300] }, { t: 3.32, d: 0.2, wide: [1440, 250, 940], narrow: [1620, 180, 760] }, { t: 3.78, d: 0.2, wide: [1240, 40, 1000], narrow: [1272, 40, 920] }]}>
          <Spot t={t} from={3.3} to={3.56} box={[1700, 478, 468, 80]} />
          <Mark t={t} at={3.6} box={[1712, 494, 440, 48]} tone="blue" />
          <Spot t={t} from={3.78} dim={false} box={[1314, 80, 138, 74]} />
        </Shot>
        <Label {...s} from={0.1} to={0.3}>{l.open}</Label><Label {...s} from={0.5} to={0.66}>{l.site}</Label><Label {...s} from={0.8} to={1}>{l.id}</Label>
        <Label {...s} right from={1.14} to={1.4}>{l.in}</Label><Label {...s} right from={1.56} to={2}>{l.out}</Label>
        <Label {...s} from={3.3} to={3.58}>{l.staged}</Label><Label {...s} from={3.78} to={99}>{l.publish}</Label>
      </div>
    </Fit>
  )
}
