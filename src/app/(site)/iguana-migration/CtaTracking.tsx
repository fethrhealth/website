'use client'

import { useEffect } from 'react'
import { useAnalytics } from '@/lib/analytics'

/** Sends one event per "Book a demo" click, named by where it was clicked (data-cta: hero, sticky, closing). */
export function CtaTracking(): null {
  const { trackEvent } = useAnalytics()
  useEffect(() => {
    const click = (e: MouseEvent): void => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-cta]')
      if (a) trackEvent('book_demo_click', { location: a.dataset.cta ?? 'unknown', page: 'iguana_migration' })
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [trackEvent])
  return null
}
