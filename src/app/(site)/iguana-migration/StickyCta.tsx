'use client'

import { useEffect, useState } from 'react'

/**
 * The sticky demo bar, except on phones, tablets and short windows: there it steps aside while a demonstration ([data-demo]) is in the
 * lower half of the screen, so it never covers one. Pinned desktop demonstrations already leave room for it.
 */
export function StickyCta({ text, label, href, startId, endId }: { text: string; label: string; href: string; startId: string; endId: string }): React.ReactElement {
  const [past, setPast] = useState(false), [end, setEnd] = useState(false), [demo, setDemo] = useState(false)
  useEffect(() => {
    const start = document.getElementById(startId), last = document.getElementById(endId)
    const roomy = window.matchMedia('(min-width: 1024px) and (min-height: 660px)')
    const read = (): void => {
      const h = window.innerHeight
      const inLowerHalf = (el: Element): boolean => { const b = el.getBoundingClientRect(); return b.height > 0 && b.top < h && b.bottom > h * 0.5 }
      setPast(Boolean(start && start.getBoundingClientRect().bottom < 0))
      setEnd(Boolean(last && last.getBoundingClientRect().top < h))
      setDemo(!roomy.matches && [...document.querySelectorAll('[data-demo]')].some(inLowerHalf))
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read) }
  }, [startId, endId])
  const show = past && !end && !demo
  return (
    <div aria-hidden={!show} style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-weak-stroke bg-primary-background/95 shadow-[0px_-4px_16px_rgba(56,62,71,0.06)] backdrop-blur transition-transform duration-300 motion-reduce:transition-none ${show ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}>
      <div className="container">
        <div className="grid grid-cols-12 gap-x-6">
          <div className="col-span-12 flex items-center justify-center gap-6 py-2.5 md:justify-between md:py-3 xl:col-start-2 xl:col-end-12">
            <p className="hidden text-base font-medium text-secondary-foreground md:block">{text}</p>
            <a data-cta="sticky" href={href} tabIndex={show ? 0 : -1} style={{ color: '#fff' }} className="inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-[#266df0] px-4 text-base font-medium transition-colors hover:bg-[#1f5ed8] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue-300 md:h-10 md:w-auto">{label}</a>
          </div>
        </div>
      </div>
    </div>
  )
}
