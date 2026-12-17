import { platform as p } from '@/data/iguana-migration-page'

/** Four plain statements beside the heading. */
export function Platform(): React.ReactElement {
  return (
    <section id="environment" className="scroll-mt-[72px] border-t border-dashed border-subtle-stroke py-14 lg:py-20">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 className="text-balance text-heading-responsive-md">{p.heading}</h2>
          <p className="mt-4 max-w-[45rem] text-lg leading-relaxed text-fg-secondary">{p.lead}</p>
        </div>
        <dl className="divide-y divide-weak-stroke border-y border-weak-stroke">
          {p.rows.map((r) => (
            <div key={r.label} className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[12.5rem_minmax(0,1fr)]">
              <dt className="text-lg font-semibold leading-7 tracking-tight text-secondary-foreground">{r.label}</dt>
              <dd className="text-lg leading-7 text-fg-secondary">{r.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
