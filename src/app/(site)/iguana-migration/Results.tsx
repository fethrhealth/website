'use client'

import { motion, useTransform, type MotionValue } from 'framer-motion'
import { Check, Pause } from 'lucide-react'
import { results as r } from '@/data/iguana-migration-page'
import { mix, ramp } from './geometry'

type T = MotionValue<number>
// One edge case first (t = 2), then it drops into its row and the other six join it.
const IN = 2.08, DROP: [number, number] = [2.44, 2.54], ROWS = 2.56, GAP = 0.035, TALLY = 2.84

function Outcome({ sent, children, big = false }: { sent: boolean; children: string; big?: boolean }): React.ReactElement {
  const size = big ? 18 : 13
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-medium ${sent ? 'text-[#0B7A4E]' : 'text-[#3A4152]'}`}>
      <span className={`flex shrink-0 items-center justify-center rounded-full ${big ? 'h-8 w-8' : 'h-[22px] w-[22px]'} ${sent ? 'bg-[#DDF8E8]' : 'bg-[#E4E8F0]'}`}>{sent ? <Check size={size} strokeWidth={2.6} /> : <Pause size={size - 2} strokeWidth={2.6} />}</span>{children}
    </span>
  )
}
function Row({ t, i, narrow }: { t: T; i: number; narrow: boolean }): React.ReactElement {
  const row = r.rows[i]!, edge = i === r.rows.length - 1
  const on = edge ? DROP[1] - 0.03 : ROWS + i * GAP
  const opacity = useTransform(t, (v) => ramp(v, on, on + 0.05)), lit = useTransform(t, (v) => (edge ? ramp(v, on, on + 0.05) * (1 - ramp(v, 2.86, 2.95)) : 0))
  return (
    <motion.div className={`relative grid items-center border-t border-[#E8EAEE] ${narrow ? 'h-[34px] grid-cols-[1fr_auto] text-[13px]' : 'h-[46px] grid-cols-[1.15fr_1.2fr_1fr] text-[16px]'}`} style={{ opacity }}>
      <motion.span className="absolute -inset-x-2 inset-y-0.5 rounded-lg bg-[#E5EEFF]" style={{ opacity: lit }} />
      <span className="relative font-medium text-[#14171C]">{row.test}</span>
      {!narrow && <span className="relative text-[#4A4F58]">{row.expected}</span>}
      <span className="relative"><Outcome sent={row.sent}>{row.sent ? r.same : r.held}</Outcome></span>
    </motion.div>
  )
}

export function Results({ t, narrow }: { t: T; narrow: boolean }): React.ReactElement {
  const opacity = useTransform(t, (v) => ramp(v, 2, 2.05) * (1 - ramp(v, 3, 3.06)))
  const card = useTransform(t, (v) => ramp(v, IN, IN + 0.06) * (1 - ramp(v, DROP[0] + 0.03, DROP[1])))
  const y = useTransform(t, (v) => mix(0, narrow ? 120 : 190, ramp(v, ...DROP))), scale = useTransform(t, (v) => mix(1, 0.6, ramp(v, ...DROP)))
  const first = useTransform(t, (v) => ramp(v, 2.18, 2.23)), second = useTransform(t, (v) => ramp(v, 2.27, 2.32))
  const head = useTransform(t, (v) => ramp(v, DROP[1] - 0.03, DROP[1] + 0.02)), tally = useTransform(t, (v) => ramp(v, TALLY, TALLY + 0.05))
  return (
    <motion.div className="absolute inset-0 bg-[#F5F8FD]" style={{ opacity }}>
      <motion.div className={`absolute ${narrow ? 'inset-x-4 top-6 p-4' : 'inset-x-[110px] top-[86px] p-9'} rounded-2xl border border-[#BFD4FB] bg-[#fff] shadow-[0px_16px_44px_rgba(24,39,75,0.1)]`} style={{ opacity: card, y, scale }}>
        <p className={`font-medium text-[#245BC2] ${narrow ? 'text-[13px]' : 'text-[16px]'}`}>{r.edge.label}</p>
        <p className={`mt-1 font-semibold tracking-tight text-[#14171C] ${narrow ? 'text-[21px] leading-7' : 'text-[32px] leading-10'}`}>{r.edge.title}</p>
        <p className={`mt-1.5 text-[#4A4F58] ${narrow ? 'text-[14px] leading-5' : 'text-[18px] leading-7'}`}>{r.edge.body}</p>
        <div className={`grid ${narrow ? 'mt-4 gap-2.5' : 'mt-8 grid-cols-2 gap-5'}`}>
          {[first, second].map((o, i) => (
            <motion.div key={i} className={`rounded-xl border border-[#E0E4EB] bg-[#FAFBFC] ${narrow ? 'px-3.5 py-2.5 text-[16px]' : 'px-5 py-5 text-[22px]'}`} style={{ opacity: o }}>
              <p className={`text-[#5C5E63] ${narrow ? 'mb-1 text-[12px]' : 'mb-3 text-[15px]'}`}>{r.columns[i + 1]}</p>
              <Outcome sent={false} big={!narrow}>{r.held}</Outcome>
            </motion.div>
          ))}
        </div>
      </motion.div>
      <div className={`absolute ${narrow ? 'inset-x-4 top-4' : 'inset-x-12 top-12'}`}>
        <motion.div className={`flex ${narrow ? 'h-[58px] gap-5' : 'h-[76px] gap-12'}`} style={{ opacity: tally }}>
          {r.tally.map((x, i) => (
            <p key={x.text} className={`flex ${narrow ? 'flex-col' : 'items-baseline gap-2.5'}`}>
              <span className={`font-semibold tracking-tight ${i ? 'text-[#3A4152]' : 'text-[#0B7A4E]'} ${narrow ? 'text-[24px] leading-7' : 'text-[40px] leading-[48px]'}`}>{x.n}</span>
              <span className={`font-medium text-[#14171C] ${narrow ? 'text-[13px] leading-5' : 'text-[18px]'}`}>{x.text}</span>
            </p>
          ))}
        </motion.div>
        <motion.div className={`grid items-center text-[#5C5E63] ${narrow ? 'h-7 grid-cols-[1fr_auto] text-[12px]' : 'h-10 grid-cols-[1.15fr_1.2fr_1fr] text-[14px]'}`} style={{ opacity: head }}>
          {r.columns.filter((_, i) => !narrow || i !== 1).map((c) => <span key={c}>{c}</span>)}
        </motion.div>
        {r.rows.map((x, i) => <Row key={x.test} t={t} i={i} narrow={narrow} />)}
      </div>
    </motion.div>
  )
}
