'use client'

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { FOCUS } from './parts'
import { LuaStage } from './LuaStage'
import { ProductStage } from './ProductStage'
import css from './sequence.module.css'

type Step = { title: string; body: string; alt: string }
type Props = {
  id: string; heading: string; lead: string; steps: Step[]; note?: string
  /** Seconds each step takes to play, and the moment shown when motion is reduced. Step i runs from t = i to i + 1. */
  seconds: number[]; stills: number[]
  stage: 'lua' | 'product'
  /** Stage on the left, on a tinted band. */
  flip?: boolean
}
const STAGES: Record<Props['stage'], ComponentType<{ t: MotionValue<number>; narrow?: boolean }>> = { lua: LuaStage, product: ProductStage }
const NAV = 72
const PINNED = '(min-width: 1024px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)' // same as sequence.module.css

/** pinned: desktop. deck: one picture at a time with Back and Next. list: desktop with reduced motion, everything at once. */
type Mode = { layout: 'pinned' | 'deck' | 'list'; narrow: boolean; still: boolean }
function useMode(): Mode | null {
  const [mode, setMode] = useState<Mode | null>(null)
  useEffect(() => {
    const qs = [PINNED, '(min-width: 1024px)', '(min-width: 700px)', '(prefers-reduced-motion: reduce)'].map((q) => window.matchMedia(q))
    const read = (): void => {
      const [pinned, desk, wide, still] = qs.map((q) => q.matches)
      setMode({ layout: pinned ? 'pinned' : desk && still ? 'list' : 'deck', narrow: !wide, still: Boolean(still) })
    }
    read()
    qs.forEach((q) => q.addEventListener('change', read))
    return () => qs.forEach((q) => q.removeEventListener('change', read))
  }, [])
  return mode
}

/**
 * A heading, a list of steps and one stage. Scrolling or choosing only decides which step is on. A step plays once, start to finish,
 * and stays on its finished picture; choosing it plays it again. Once the page has moved past the section it folds to one screen,
 * so scrolling back up never stops at each step. It unfolds again when the page is back above it.
 */
export function Sequence(props: Props): React.ReactElement {
  const { id, heading, lead, steps, note, stage, flip } = props
  const mode = useMode()
  return (
    <section data-flip={flip} className={css.section}>
      {mode?.layout === 'pinned' ? <Pinned {...props} /> : (
        <div id={id} className={`${css.flat} scroll-mt-[72px]`}>
          <h2 className="max-w-[22em] text-balance text-heading-responsive-md">{heading}</h2>
          <p className="mt-4 max-w-[45rem] text-lg leading-relaxed text-fg-secondary">{lead}</p>
          {mode?.layout === 'deck' && <Deck {...props} mode={mode} />}
          {mode?.layout !== 'deck' && (
            <ol className={css.list}>
              {steps.map((s, i) => (
                <li key={s.title}>
                  <div><h3 className={css.title}><span className={css.num}>{i + 1}</span>{s.title}</h3><p className="mt-3 text-lg leading-relaxed text-fg-secondary">{s.body}</p><span className="sr-only">{s.alt}</span></div>
                  {mode && <div className={css[stage]}><Still {...props} at={props.stills[i]!} /></div>}
                </li>
              ))}
            </ol>
          )}
          {note && <p className="mt-6 max-w-[45rem] text-sm leading-relaxed text-fg-tertiary">{note}</p>}
        </div>
      )}
    </section>
  )
}

/** Plays step `now` on its own clock. `take` changes when someone asks to see it again. */
function usePlay(now: number, take: number, seconds: number[], ready: boolean): { t: MotionValue<number>; veil: MotionValue<number> } {
  const t = useMotionValue(0), veil = useMotionValue(1)
  const played = useRef(new Set<number>()), lastTake = useRef(take)
  useEffect(() => {
    if (!ready || now < 0) return undefined
    const again = take !== lastTake.current
    lastTake.current = take
    // Just short of the next step, so a finished picture never starts the one after it.
    const end = now + 0.998, done = played.current.has(now) && !again
    const play = (): ReturnType<typeof animate> => animate(t, end, { duration: seconds[now]! * (end - t.get()), ease: 'linear', onComplete: () => { played.current.add(now) } })
    if (!done && t.get() >= now - 0.003 && t.get() <= now) { t.set(now); const a = play(); return () => a.stop() }
    let run: ReturnType<typeof animate> | undefined
    const fade = animate(veil, 0, { duration: 0.16, onComplete: () => { t.set(done ? end : now); animate(veil, 1, { duration: 0.2 }); if (!done) run = play() } })
    return () => { fade.stop(); run?.stop(); veil.set(1) }
  }, [now, take, ready, seconds, t, veil])
  return { t, veil }
}

function Pinned({ id, heading, lead, steps, note, seconds, stage }: Props): React.ReactElement {
  const Stage = STAGES[stage], n = steps.length
  const region = useRef<HTMLDivElement>(null), locked = useRef(0)
  const [now, setNow] = useState(-1), [take, setTake] = useState(0), [folded, setFolded] = useState(false)
  const isFolded = useRef(false)
  const { t, veil } = usePlay(now, take, seconds, true)
  const span = useCallback((): [number, number] => {
    const el = region.current!
    return [el.getBoundingClientRect().top + window.scrollY - NAV, el.offsetHeight - (window.innerHeight - NAV)]
  }, [])
  useEffect(() => {
    const read = (): void => {
      if (!region.current || isFolded.current || Date.now() < locked.current) return
      const [top, length] = span()
      if (window.scrollY < top - window.innerHeight * 0.45) return
      setNow(Math.min(n - 1, Math.max(0, Math.floor(((window.scrollY - top) / length) * (n + 0.5)))))
    }
    // A real scroll always wins over a jump that is still travelling.
    const release = (): void => { locked.current = 0 }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('wheel', release, { passive: true })
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('wheel', release) }
  }, [n, span])
  useEffect(() => {
    let timer = 0, last = window.scrollY
    const settle = (): void => {
      const el = region.current
      if (!el) return
      const box = el.getBoundingClientRect()
      if (!isFolded.current && box.bottom < 0) {
        // Folding happens above the screen: keep what the visitor is looking at exactly where it is.
        const root = document.documentElement
        root.style.overflowAnchor = 'none'
        isFolded.current = true
        flushSync(() => setFolded(true))
        window.scrollBy({ top: el.getBoundingClientRect().bottom - box.bottom, behavior: 'instant' })
        last = window.scrollY
        requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = '' }))
      } else if (isFolded.current && box.top > window.innerHeight) {
        isFolded.current = false
        setFolded(false)
      }
    }
    // Wait for a pause, so a jump to a later section isn't interrupted. Turning back up can't wait.
    const scroll = (): void => {
      const up = window.scrollY < last
      last = window.scrollY
      window.clearTimeout(timer)
      if (up && !isFolded.current) settle()
      else timer = window.setTimeout(settle, 150)
    }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => { window.clearTimeout(timer); window.removeEventListener('scroll', scroll) }
  }, [])
  const choose = (i: number): void => {
    if (isFolded.current) { setNow(i); setTake((v) => v + 1); return }
    const [top, length] = span()
    locked.current = Date.now() + 900
    setNow(i)
    setTake((v) => v + 1)
    window.scrollTo({ top: top + (length * (i + 0.5)) / (n + 0.5), behavior: 'smooth' })
  }
  return (
    <div ref={region} id={id} data-folded={folded} className={`${css.region} scroll-mt-[72px]`} style={{ '--n': n } as React.CSSProperties}>
      <div className={css.pin}>
        <div className={css.copy}>
          <h2 className="max-w-[22em] text-balance text-heading-responsive-md">{heading}</h2>
          <p className="mt-4 max-w-[45rem] text-lg leading-relaxed text-fg-secondary">{lead}</p>
          <ol className={css.steps}>
            {steps.map((s, i) => {
              const on = Math.max(now, 0) === i
              return (
                <li key={s.title} data-active={on} aria-current={on ? 'step' : undefined} className={css.step}>
                  {on && <span aria-hidden className={css.track}><Bar t={t} i={i} axis="y" /></span>}
                  <h3 className={css.title}><button type="button" onClick={() => choose(i)} className={`${css.hit} ${FOCUS}`}><span className={css.num}>{i + 1}</span>{s.title}</button></h3>
                  <div className={css.body}><p className="text-fg-secondary">{s.body}</p></div>
                  <span className="sr-only">{s.alt}</span>
                </li>
              )
            })}
          </ol>
        </div>
        <div className={css.stage}>
          <motion.div className={css[stage]} style={{ opacity: veil }}><Stage t={t} /></motion.div>
          {note && <p className="mt-4 max-w-[44rem] text-balance text-center text-sm leading-relaxed text-fg-tertiary">{note}</p>}
        </div>
      </div>
    </div>
  )
}

/** Phones, tablets and short windows: one picture, one step at a time, moved on by the visitor. */
function Deck({ steps, seconds, stills, stage, mode }: Props & { mode: Mode }): React.ReactElement {
  const Stage = STAGES[stage], n = steps.length
  const ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, amount: 0.5 })
  const [now, setNow] = useState(0), [take, setTake] = useState(0)
  const { t, veil } = usePlay(now, take, seconds, seen && !mode.still)
  useEffect(() => { if (mode.still) t.set(stills[now]!) }, [mode.still, now, stills, t])
  const go = (i: number): void => { if (i === now) setTake((v) => v + 1); setNow(i) }
  const button = `inline-flex min-h-11 items-center gap-2 rounded-[10px] text-base font-medium ${FOCUS}`
  return (
    <div className="mt-6">
      <div role="group" aria-label="Choose a step" className="flex gap-2">
        {steps.map((s, i) => (
          <button key={s.title} type="button" aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === now ? 'step' : undefined} onClick={() => go(i)} className={`flex h-11 flex-1 items-center rounded ${FOCUS}`}>
            <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#DCE4F1]">{i < now ? <span className="block h-full bg-[#266DF0]" /> : i === now && (mode.still ? <span className="block h-full bg-[#266DF0]" /> : <Bar t={t} i={i} axis="x" />)}</span>
          </button>
        ))}
      </div>
      {/* Every step's copy shares one cell, so the picture never moves when the step changes. */}
      <ol className="mt-1 grid">
        {steps.map((s, i) => (
          <li key={s.title} aria-hidden={i !== now} className={`[grid-area:1/1] ${i === now ? '' : 'invisible'}`}>
            <h3 className={css.title}><span className={css.num}>{i + 1}</span>{s.title}</h3>
            <p className="mt-2 text-lg leading-relaxed text-fg-secondary">{s.body}</p><span className="sr-only">{s.alt}</span>
          </li>
        ))}
      </ol>
      <div ref={ref} data-demo className="mt-4">
        <motion.div className={css[stage]} style={{ opacity: veil }}><Stage t={t} narrow={mode.narrow} /></motion.div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(now - 1)} disabled={now === 0} className={`${button} px-2 text-fg-secondary disabled:invisible`}><ArrowLeft size={17} aria-hidden />Back</button>
          {now < n - 1
            ? <button type="button" onClick={() => go(now + 1)} className={`${button} border border-[#BFD4FB] whitespace-nowrap bg-[#EEF4FF] px-3.5 text-[#1B4FB5]`}>{steps[now + 1]!.title}<ArrowRight size={17} aria-hidden /></button>
            : !mode.still && <button type="button" onClick={() => go(now)} className={`${button} px-2 text-fg-secondary`}><RotateCcw size={16} aria-hidden />Play again</button>}
        </div>
      </div>
    </div>
  )
}
function Still({ stage, at }: Props & { at: number }): React.ReactElement {
  const Stage = STAGES[stage], t = useMotionValue(at)
  return <Stage t={t} />
}
function Bar({ t, i, axis }: { t: MotionValue<number>; i: number; axis: 'x' | 'y' }): React.ReactElement {
  const p = useTransform(t, (v) => Math.min(1, Math.max(0, (v - i) / 0.998)))
  return <motion.span className="block h-full w-full rounded-full bg-[#266DF0]" style={axis === 'y' ? { scaleY: p, transformOrigin: 'top' } : { scaleX: p, transformOrigin: 'left' }} />
}
