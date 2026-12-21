'use client'

import { useRef, useState } from 'react'
import { useAnalytics } from '@/lib/analytics'
import { useSpamTrap } from '@/components/ui/useSpamTrap'
import { form } from '@/data/iguana-migration-page'
import { Select } from './Select'

const FIELD = 'block w-full rounded-[10px] border bg-[#fff] px-[13px] py-[10px] text-base text-secondary-foreground outline-none transition-shadow focus:ring-[3px] focus:ring-blue-300'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/ // same check as src/app/api/talk-to-sales
const FIELDS = [
  { id: 'firstName', label: 'First name', type: 'text', auto: 'given-name', required: true },
  { id: 'lastName', label: 'Last name', type: 'text', auto: 'family-name', required: true },
  { id: 'email', label: 'Email', type: 'email', auto: 'email', required: true },
  { id: 'organization', label: 'Organization', type: 'text', auto: 'organization', required: false },
] as const
type Id = (typeof FIELDS)[number]['id']

/**
 * Lead form: name, work email, organization, number of Iguana channels.
 * Sends to /api/talk-to-sales (Sales leads in Payload, which notifies Fethr OS) with source "iguana-migration".
 */
export function ContactForm(): React.ReactElement {
  const [errors, setErrors] = useState<Partial<Record<Id, string>>>({})
  const [done, setDone] = useState(false), [sending, setSending] = useState(false), [failed, setFailed] = useState('')
  const { trap, trapFields } = useSpamTrap()
  const { trackFormSubmit } = useAnalytics()
  const panel = useRef<HTMLDivElement>(null)

  const submit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const value = (id: Id): string => String(data.get(id) ?? '').trim()
    const next: Partial<Record<Id, string>> = {}
    for (const f of FIELDS) if ((f.required && !value(f.id)) || (f.id === 'email' && value('email') && !EMAIL.test(value('email')))) next[f.id] = form.errors[f.id]
    setErrors(next)
    const first = FIELDS.find((f) => next[f.id])
    if (first) { e.currentTarget.querySelector<HTMLInputElement>(`[name=${first.id}]`)?.focus(); return }
    const channels = String(data.get('channels') ?? '')
    setSending(true); setFailed('')
    try {
      const res = await fetch('/api/talk-to-sales', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: value('firstName'), lastName: value('lastName'), companyEmail: value('email'),
          details: `Organization: ${value('organization') || 'not given'}\nIguana channels: ${channels || 'not given'}`,
          source: 'iguana-migration', ...trapFields(),
        }),
      })
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? form.failed)
    } catch (err) {
      setFailed(err instanceof Error ? err.message : form.failed); setSending(false); return
    }
    setSending(false)
    trackFormSubmit('iguana_migration', { channels: channels || 'not_given' })
    setDone(true)
    requestAnimationFrame(() => panel.current?.focus())
  }

  return (
    <div className="rounded-2xl border border-weak-stroke bg-[#fff] p-5 shadow-[0px_12px_40px_rgba(24,39,75,0.07)] lg:p-8">
      {done && (
        <div ref={panel} tabIndex={-1} role="status" className="flex min-h-[24rem] flex-col items-start justify-center outline-none">
          <h3 className="text-2xl font-semibold tracking-tight text-secondary-foreground">{form.done.title}</h3>
          <p className="mt-3 text-lg text-fg-secondary">{form.done.body}</p>
          <button type="button" onClick={() => setDone(false)} className="mt-6 min-h-11 rounded text-base font-medium text-fg-link underline underline-offset-4 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue-300">{form.done.again}</button>
        </div>
      )}
      <form noValidate aria-label={form.submit} onSubmit={(e) => void submit(e)} hidden={done}>
        {trap}
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.id} className={f.id.endsWith('Name') ? '' : 'sm:col-span-2'}>
              <label htmlFor={`iguana-${f.id}`} className="mb-1.5 block text-sm font-medium text-secondary-foreground">{f.label}{f.required && <span aria-hidden className="text-[#B42318]">*</span>}</label>
              <input id={`iguana-${f.id}`} name={f.id} aria-required={f.required} type={f.type} autoComplete={f.auto} aria-invalid={Boolean(errors[f.id])} aria-describedby={errors[f.id] ? `iguana-${f.id}-error` : undefined}
                className={`${FIELD} ${errors[f.id] ? 'border-[#D92D20]' : 'border-[#CDD2DA]'}`} />
              {errors[f.id] && <p id={`iguana-${f.id}-error`} className="mt-1.5 text-sm text-[#B42318]">{errors[f.id]}</p>}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label id="iguana-channels-label" htmlFor="iguana-channels" className="mb-1.5 block text-sm font-medium text-secondary-foreground">{form.channels}</label>
            <Select id="iguana-channels" name="channels" options={form.options} placeholder="Select" className={`${FIELD} border-[#CDD2DA]`} />
          </div>
        </div>
        {failed && <p role="alert" className="mt-4 text-sm text-[#B42318]">{failed}</p>}
        <button type="submit" disabled={sending} aria-busy={sending} className="mt-6 inline-flex disabled:opacity-60 h-11 w-full items-center justify-center rounded-[10px] border border-[#266DF0] bg-[#fff] px-4 text-base font-medium text-[#1F5ED8] transition-colors hover:bg-[#EEF4FF] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-blue-300">{sending ? form.sending : form.submit}</button>
      </form>
    </div>
  )
}
