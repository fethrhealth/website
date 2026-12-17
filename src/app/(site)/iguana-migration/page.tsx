import type { Metadata } from 'next'
import { InnerSection, PROSE } from '@/components/inner/InnerSection'
import { FaqList } from '@/components/inner/Blocks'
import { BOOK_DEMO_HREF } from '@/data/booking'
import { timeline } from '@/data/iguana-migration-page'
import { beyond, closing, control, DEMO, faq, hero, lua } from '@/data/iguana-migration-page'
import { FOCUS } from './parts'
import { MoveTimeline } from './MoveTimeline'
import { ContactForm } from './ContactForm'
import { CtaTracking } from './CtaTracking'
import { HeroTeaser } from './HeroTeaser'
import { Platform } from './Platform'
import { PromptMap } from './PromptMap'
import { Sequence } from './Sequence'
import { StickyCta } from './StickyCta'

export const metadata: Metadata = {
  title: { absolute: hero.title },
  description: hero.description,
  // Indexed only on the production site. Vercel staging and previews stay out of search.
  robots: process.env.VERCEL_ENV === 'production' ? { index: true, follow: true } : { index: false, follow: false },
  alternates: { canonical: '/iguana-migration' },
  openGraph: { title: hero.social.title, description: hero.social.description, url: '/iguana-migration', type: 'website', siteName: 'Fethr Health' },
  twitter: { card: 'summary_large_image', title: hero.social.title, description: hero.social.description },
}

const FAQ_LD = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.items.map((q) => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })),
}

const BUTTON = `inline-flex h-11 items-center justify-center whitespace-nowrap rounded-[10px] bg-[#266df0] px-5 text-base font-medium transition-colors hover:bg-[#1f5ed8] ${FOCUS}`

export default function IguanaMigrationPage(): React.ReactElement {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD).replace(/</g, '\\u003c') }} />
      <CtaTracking />
      <section className="border-b border-subtle-stroke">
        <div className="container">
          <div className="grid grid-cols-12 gap-x-6 pb-14 pt-12 lg:pb-16 lg:pt-14">
            <div className="col-span-12 grid min-w-0 items-center gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:col-start-2 xl:col-end-12 xl:gap-x-14">
              <header>
                <h1 className="text-heading-responsive-lg lg:!text-[3rem] lg:!leading-[3.25rem]">{hero.first} <span className="text-fg-link">{hero.accent}</span></h1>
                <p className="mt-6 text-xl leading-snug text-secondary-foreground">{hero.hook}</p>
                <p className="mt-4 text-base leading-relaxed text-fg-secondary">{hero.body}<a href={hero.bodyLink.href} className={`rounded font-medium text-secondary-foreground underline decoration-[#c5cad3] underline-offset-4 hover:decoration-current ${FOCUS}`}>{hero.bodyLink.label}</a>{hero.bodyEnd}</p>
                <div className="mt-8">
                  <a id="hero-cta" data-cta="hero" href={BOOK_DEMO_HREF} style={{ color: '#fff' }} className={BUTTON}>{DEMO.short}</a>
                </div>
              </header>
              <div className="min-w-0"><HeroTeaser /></div>
            </div>
          </div>
        </div>
      </section>
      {/* Stage shadows and dot grids reach past the column; clip them here so the page never scrolls sideways. */}
      <div className="overflow-x-clip"><div className="container">
        <div className="grid grid-cols-12 gap-x-6">
          <div className="col-span-12 min-w-0 xl:col-start-2 xl:col-end-12">
            <Sequence id="lua" heading={lua.heading} lead={lua.lead} steps={lua.steps} stage="lua" seconds={LUA_SECONDS} stills={LUA_STILLS} />
            <Sequence id="control" heading={control.heading} lead={control.lead} steps={control.steps} stage="product" flip seconds={CONTROL_SECONDS} stills={CONTROL_STILLS} />
            <Platform />
            <InnerSection id="timeline" heading={timeline.heading} lead={timeline.body[0]}>
              <p className={`-mt-4 mb-10 text-lg leading-relaxed text-fg-secondary lg:-mt-6 lg:mb-12 ${PROSE}`}>{timeline.body[1]}</p>
              <MoveTimeline />
            </InnerSection>
            <section id="beyond" className="scroll-mt-[72px] border-t border-dashed border-subtle-stroke py-14 lg:py-20">
              <h2 className="max-w-[22em] text-balance text-heading-responsive-lg">{beyond.heading}</h2>
              <p className="mt-5 max-w-[45rem] text-xl leading-relaxed text-fg-secondary">{beyond.lead}</p>
              <PromptMap />
            </section>
            <InnerSection id="faq" heading={faq.heading}><FaqList items={faq.items} /></InnerSection>
          </div>
        </div>
      </div></div>
      <section id="demo" className="scroll-mt-[72px] border-t border-weak-stroke bg-surface-subtle">
        <div className="container">
          <div className="grid grid-cols-12 gap-x-6 py-16 lg:py-24">
            <div className="col-span-12 grid min-w-0 gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-center xl:col-start-2 xl:col-end-12">
              <div>
                <h2 className="text-balance text-heading-responsive-lg">{closing.heading} <span className="text-fg-link">{closing.accent}</span></h2>
                <p className="mt-6 max-w-[36rem] text-xl leading-snug text-secondary-foreground lg:text-2xl lg:leading-snug">{closing.lead}</p>
                <p className="mt-4 max-w-[38rem] text-lg leading-relaxed text-fg-secondary">{closing.body}</p>
                <a data-cta="closing" href={BOOK_DEMO_HREF} style={{ color: '#fff' }} className={`mt-8 ${BUTTON}`}>{DEMO.long}</a>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
      <StickyCta text={closing.sticky} label={DEMO.short} href={BOOK_DEMO_HREF} startId="hero-cta" endId="demo" />
    </>
  )
}
// Stable references: Sequence replays a step when these change.
const LUA_SECONDS = [5.5, 15.5, 6.5], LUA_STILLS = [0.99, 1.65, 2.99]
const CONTROL_SECONDS = [8.5, 7, 9, 7], CONTROL_STILLS = [0.99, 1.99, 2.99, 3.99]
