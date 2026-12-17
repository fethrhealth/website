import type { ReactNode } from 'react'
import { RichText } from '@/components/inner/RichText'

/** Prose column width for body copy on inner pages. */
export const PROSE = 'max-w-[45rem]'

/**
 * One section of an inner page: optional eyebrow, H2 (the anchor), optional lead
 * paragraph (rich text), then any blocks. Sections are separated by a
 * dashed rule, matching the site's SectionLabel style.
 */
export function InnerSection({
  id,
  eyebrow,
  heading,
  lead,
  children,
}: {
  id: string
  /** Optional small label above the H2. */
  eyebrow?: string
  heading: string
  lead?: string
  children?: ReactNode
}): React.ReactElement {
  return (
    <section className="border-t border-dashed border-subtle-stroke py-14 first-of-type:border-t-0 lg:py-20">
      {eyebrow && <p className="text-overline">{eyebrow}</p>}
      <h2 id={id} className={`${eyebrow ? 'mt-3 ' : ''}max-w-[22em] scroll-mt-44 text-balance text-heading-responsive-md`}>
        {heading}
      </h2>
      {lead && (
        <p className={`mt-6 ${PROSE} text-lg leading-relaxed text-fg-secondary`}>
          <RichText text={lead} />
        </p>
      )}
      {children && <div className="mt-8 lg:mt-10">{children}</div>}
    </section>
  )
}

/** A small secondary paragraph (sources, fine print). */
export function FinePrint({ text }: { text: string }): React.ReactElement {
  return (
    <p className={`${PROSE} text-sm leading-relaxed text-fg-tertiary`}>
      <RichText text={text} />
    </p>
  )
}
