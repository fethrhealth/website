import { Fragment, type ReactNode } from 'react'
import { SHOW_REVIEW_MARKERS, SHOW_REVIEW_PILLS } from '@/data/review-markers'

type PillKind = 'ym' | 'source'

const PILL: Record<PillKind, { label: string; cls: string }> = {
  ym: { label: 'YM review', cls: 'border-amber-300 bg-amber-50 text-amber-800' },
  source: { label: 'Source check', cls: 'border-sky-300 bg-sky-50 text-sky-800' },
}

/**
 * Small review pill with its question in a hover/focus popover (and in the
 * accessible name). Review mode only: renders nothing when SHOW_REVIEW_MARKERS
 * is false.
 */
export function ReviewPill({ kind = 'ym', text, id }: { kind?: PillKind; text: string; id?: string }): ReactNode {
  if (!SHOW_REVIEW_MARKERS || !SHOW_REVIEW_PILLS) return null
  const p = PILL[kind]
  return (
    <span className="group/pill relative ml-1 inline-block align-middle" data-review={kind}>
      <span
        tabIndex={0}
        aria-label={`${p.label}${id ? ` (${id})` : ''}: ${text}`}
        className={`inline-flex cursor-help select-none items-center whitespace-nowrap rounded-full border px-2 py-px text-[11px] font-medium leading-[16px] outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${p.cls}`}
      >
        {p.label}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 hidden whitespace-normal rounded-lg border border-weak-stroke bg-primary-background p-3 text-left text-xs font-normal leading-snug text-fg-secondary shadow-[0px_4px_16px_rgba(56,62,71,0.14)] group-hover/pill:block group-focus-within/pill:block sm:absolute sm:inset-x-auto sm:bottom-full sm:left-0 sm:mb-2 sm:w-80"
      >
        {id && <span className="mb-1 block font-semibold text-secondary-foreground">{id}</span>}
        {text}
      </span>
    </span>
  )
}

/**
 * ReviewMarker — review pill or placeholder box.
 * Hidden entirely when SHOW_REVIEW_MARKERS is false.
 */
export function ReviewMarker({
  kind,
  text,
  children,
}: {
  kind: 'confirm' | 'ym' | 'source' | 'placeholder'
  text: string
  children?: ReactNode
}): ReactNode {
  if (!SHOW_REVIEW_MARKERS) return null
  if (kind !== 'placeholder') return <ReviewPill kind={kind === 'source' ? 'source' : 'ym'} text={text} />
  const Tag = children ? 'div' : 'span'
  return (
    <Tag className="my-2 block rounded-xl border border-dashed border-[#c5cad3] bg-[#fafafb] px-4 py-3 text-sm text-fg-tertiary">
      {text}
      {children}
    </Tag>
  )
}

/** {YM: [ID] question}, {CONFIRM: question} (same pill), {SOURCE: note}, [PLACEHOLDER: text], [[label|url]] */
const TOKEN =
  /\{(YM|CONFIRM|SOURCE):\s*(?:\[([^\]]+)\]\s*)?([^}]*)\}|\[PLACEHOLDER:\s*([^\]]*)\]|\[\[([^|\]]+)\|([^\]]+)\]\]/g

/** Renders copy with review-pill, placeholder and link markup. */
export function RichText({ text }: { text: string }): ReactNode {
  const out: ReactNode[] = []
  let last = 0
  let i = 0
  for (const m of text.matchAll(TOKEN)) {
    const start = m.index ?? 0
    // Drop the space before a hidden marker so sentences stay tidy.
    let before = text.slice(last, start)
    if ((!SHOW_REVIEW_MARKERS && (m[1] !== undefined || m[4] !== undefined)) || (!SHOW_REVIEW_PILLS && m[1] !== undefined))
      before = before.replace(/\s+$/, '')
    out.push(before)
    if (m[1] !== undefined) {
      out.push(
        <ReviewPill key={i++} kind={m[1] === 'SOURCE' ? 'source' : 'ym'} id={m[2]?.trim()} text={(m[3] ?? '').trim()} />,
      )
    } else if (m[4] !== undefined) {
      out.push(<ReviewMarker key={i++} kind="placeholder" text={m[4].trim()} />)
    } else if (m[5] !== undefined && m[6] !== undefined) {
      out.push(
        <a
          key={i++}
          href={m[6]}
          {...(/^https?:/.test(m[6]) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="underline decoration-[#c5cad3] underline-offset-[3px] hover:decoration-current"
        >
          {m[5]}
        </a>,
      )
    }
    last = start + m[0].length
  }
  out.push(text.slice(last))
  return <Fragment>{out}</Fragment>
}

/** Strips all markup to plain text (for JSON-LD / metadata). */
export function plainText(text: string): string {
  return text
    .replace(/\s*\{(?:YM|CONFIRM|SOURCE):[^}]*\}/g, '')
    .replace(/\s*\[PLACEHOLDER:[^\]]*\]/g, '')
    .replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')
    .trim()
}
