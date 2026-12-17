'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

type Option = { value: string; label: string }

/** A dropdown drawn in the page's own type. The browser's built-in list can't be styled. Submits through a hidden field. */
export function Select({ id, name, options, placeholder, className }: { id: string; name: string; options: Option[]; placeholder: string; className: string }): React.ReactElement {
  const all = [{ value: '', label: placeholder }, ...options]
  const [open, setOpen] = useState(false), [value, setValue] = useState(0), [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return undefined
    const away = (e: PointerEvent): void => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])
  const show = (): void => { setActive(value); setOpen(true) }
  const pick = (i: number): void => { setValue(i); setOpen(false) }
  const key = (e: React.KeyboardEvent): void => {
    const last = all.length - 1
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show() } return }
    if (e.key === 'Tab') { setOpen(false); return }
    const to: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }
    if (e.key in to) setActive(to[e.key]!)
    else if (e.key === 'Enter' || e.key === ' ') pick(active)
    else if (e.key === 'Escape') setOpen(false)
    else return
    e.preventDefault()
  }
  return (
    <div ref={root} className="relative">
      <input type="hidden" name={name} value={all[value]!.value} />
      <button id={id} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${id}-label ${id}`} aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={key} className={`${className} flex items-center justify-between gap-3 text-left`}>
        <span className={value === 0 ? 'text-fg-tertiary' : ''}>{all[value]!.label}</span>
        <ChevronDown size={18} aria-hidden className={`shrink-0 text-fg-tertiary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} hidden={!open} className="absolute inset-x-0 bottom-full z-20 mb-1.5 rounded-xl border border-[#CDD2DA] bg-[#fff] p-1.5 shadow-[0px_12px_36px_rgba(24,39,75,0.16)]">
        {all.map((o, i) => (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === value} onPointerMove={() => setActive(i)} onClick={() => pick(i)}
            className={`flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-2.5 text-base ${i === active ? 'bg-[#EEF4FF] text-[#1B4FB5]' : 'text-secondary-foreground'}`}>
            {o.label}{i === value && <Check size={16} aria-hidden />}
          </li>
        ))}
      </ul>
    </div>
  )
}
