import type { ReactNode } from 'react'

export const FOCUS = 'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue-300'
export const MONO = '[font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]'
export const FRAME = 'overflow-hidden rounded-2xl border border-weak-stroke bg-white shadow-[0px_12px_40px_rgba(24,39,75,0.08)]'

export function Label({ children, className = '' }: { children: ReactNode; className?: string }): React.ReactElement {
  return <p className={`text-sm font-medium text-fg-tertiary ${className}`}>{children}</p>
}

export function PlayButton({ label, onClick }: { label: string; onClick: () => void }): React.ReactElement {
  return (
    <button type="button" onClick={onClick}
      className={`min-h-10 shrink-0 rounded text-sm font-medium text-secondary-foreground underline decoration-[#c5cad3] underline-offset-4 hover:decoration-current ${FOCUS}`}>
      {label}
    </button>
  )
}

/** A quiet disclosure for technical detail. */
export function More({ label, children, className = 'mt-6' }: { label: string; children: ReactNode; className?: string }): React.ReactElement {
  return (
    <details className={`group ${className}`}>
      <summary className={`flex min-h-10 w-fit cursor-pointer list-none items-center gap-2 rounded text-base font-medium text-fg-link [&::-webkit-details-marker]:hidden ${FOCUS}`}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform group-open:rotate-90 motion-reduce:transition-none">
          <path d="m4 2 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </summary>
      <div className="pt-4">{children}</div>
    </details>
  )
}

export function Check(): React.ReactElement {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden className="shrink-0">
      <circle cx="9" cy="9" r="8.5" fill="#DDF9E4" stroke="#C7F4D3" />
      <path d="M5.5 9.2 8 11.6l4.5-5" stroke="#0B935D" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
