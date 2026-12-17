import { RichText } from '@/components/inner/RichText'
import { PROSE } from '@/components/inner/InnerSection'

export interface Card {
  title: string
  body: string
  /** Small label above the title, e.g. a phase name. */
  label?: string
}

const COLS: Record<2 | 3 | 5, string> = {
  2: 'sm:grid-cols-2',
  3: 'md:grid-cols-3',
  5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
}

/** Grid of bordered cards; `numbered` adds 1, 2, 3 badges. */
export function CardGrid({
  items,
  columns = 3,
  numbered = false,
  compact = false,
}: {
  items: Card[]
  columns?: 2 | 3 | 5
  numbered?: boolean
  compact?: boolean
}): React.ReactElement {
  const List = numbered ? 'ol' : 'ul'
  return (
    <List className={`grid gap-4 ${COLS[columns]}`}>
      {items.map((c, i) => (
        <li key={c.title} className={`rounded-2xl border border-weak-stroke bg-primary-background ${compact ? 'p-5' : 'p-5 lg:p-6'}`}>
          {(numbered || c.label) && (
            <div className="mb-4 flex items-center gap-3">
              {numbered && (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-subtle text-sm font-semibold text-secondary-foreground">
                  {i + 1}
                </span>
              )}
              {c.label && <span className="text-overline">{c.label}</span>}
            </div>
          )}
          <h3 className={`${compact ? 'text-base' : 'text-lg'} font-semibold text-secondary-foreground`}>{c.title}</h3>
          <p className={`mt-2 ${compact ? 'text-sm' : 'text-base'} leading-relaxed text-fg-secondary`}>
            <RichText text={c.body} />
          </p>
        </li>
      ))}
    </List>
  )
}

/** Numbered question list without card borders: one column on mobile, two on desktop. */
export function NumberedList({ items }: { items: { title: string; body: string }[] }): React.ReactElement {
  return (
    <ol className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      {items.map((q, i) => (
        <li key={q.title} className="flex gap-4">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-sm font-semibold text-secondary-foreground">
            {i + 1}
          </span>
          <div>
            <h3 className="text-lg font-semibold leading-snug text-secondary-foreground">{q.title}</h3>
            <p className="mt-1.5 text-base leading-relaxed text-fg-secondary">
              <RichText text={q.body} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Row of short value + label tiles. */
export function StatTiles({
  items,
  compact = false,
}: {
  items: { value: string; label: string }[]
  compact?: boolean
}): React.ReactElement {
  return (
    <ul className={`grid sm:grid-cols-2 xl:grid-cols-4 ${compact ? 'gap-3' : 'gap-4'}`}>
      {items.map((s) => (
        <li key={s.value} className={`rounded-2xl border border-weak-stroke bg-primary-background ${compact ? 'p-4' : 'p-5'}`}>
          <p className={`${compact ? 'text-xl' : 'text-2xl'} font-semibold tracking-tight text-secondary-foreground`}>{s.value}</p>
          <p className="mt-2 text-sm leading-relaxed text-fg-secondary">
            <RichText text={s.label} />
          </p>
        </li>
      ))}
    </ul>
  )
}

/** Label + text rows (e.g. answers to a list of questions), separated by thin rules. */
export function LabelledRows({ items }: { items: { label: string; body: string }[] }): React.ReactElement {
  return (
    <dl className={`${PROSE} divide-y divide-weak-stroke border-y border-weak-stroke`}>
      {items.map((r) => (
        <div key={r.label} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
          <dt className="text-base font-semibold text-secondary-foreground">{r.label}</dt>
          <dd className="text-base leading-relaxed text-fg-secondary">
            <RichText text={r.body} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Stacked, collapsible Q&A (native <details>, no JS). */
/** The site's bracketed [+] / [–] accordion toggle (as in FaqSection), driven by <details open>. */
function BracketToggle(): React.ReactElement {
  return (
    <svg
      width="19.2"
      height="12"
      strokeWidth="1.5"
      stroke="currentColor"
      aria-hidden="true"
      className="mt-[5px] shrink-0 text-white-900 transition-colors duration-[400ms] ease-in-out group-hover:text-black-800 group-hover:duration-150 group-open:text-black-800"
    >
      <line x1="0" y1="0.75" x2="20%" y2="0.75" />
      <line x1="0.75" y1="0" x2="0.75" y2="100%" />
      <line x1="0" y1="11.25" x2="20%" y2="11.25" />
      <line x1="6" y1="50%" x2="13.2" y2="50%" />
      <line
        x1="50%"
        y1="2.4"
        x2="50%"
        y2="9.6"
        className="transition-transform duration-[400ms] ease-in-out group-open:scale-y-0"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      <line x1="80%" y1="0.75" x2="100%" y2="0.75" />
      <line x1="18.45" y1="0" x2="18.45" y2="100%" />
      <line x1="80%" y1="11.25" x2="100%" y2="11.25" />
    </svg>
  )
}

export function FaqList({ items }: { items: { id: string; question: string; answer: string }[] }): React.ReactElement {
  return (
    <div className={PROSE}>
      {items.map((q) => (
        <details key={q.id} id={q.id} className="group border-b border-weak-stroke py-6 first:pt-0">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-semibold text-secondary-foreground [&::-webkit-details-marker]:hidden">
            <span>{q.question}</span>
            <BracketToggle />
          </summary>
          <div className="pr-2 pt-3 text-base leading-relaxed text-fg-secondary lg:pr-16">
            <RichText text={q.answer} />
          </div>
        </details>
      ))}
    </div>
  )
}

/** Full-width closing block: copy on the left, a form or buttons on the right. */
export function CtaBlock({
  id,
  eyebrow,
  heading,
  body,
  children,
}: {
  id: string
  /** Optional small label above the H2. */
  eyebrow?: string
  heading: string
  /** Rich text; a blank line starts a new paragraph. */
  body: string
  children: React.ReactNode
}): React.ReactElement {
  return (
    <section id={id} className="scroll-mt-40 border-t border-weak-stroke bg-surface-subtle">
      <div className="container">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 py-16 lg:py-24">
          <div className="col-span-12 lg:col-span-6 xl:col-start-2 xl:col-end-7">
            {eyebrow && <p className="text-overline">{eyebrow}</p>}
            <h2 className={`${eyebrow ? 'mt-3 ' : ''}text-balance text-heading-responsive-md`}>{heading}</h2>
            {body.split('\n\n').map((para, i) => (
              <p key={i} className={`${i === 0 ? 'mt-6' : 'mt-4'} max-w-[34rem] text-lg leading-relaxed text-fg-secondary`}>
                <RichText text={para} />
              </p>
            ))}
          </div>
          <div className="col-span-12 lg:col-span-6 xl:col-start-8 xl:col-end-12">{children}</div>
        </div>
      </div>
    </section>
  )
}
