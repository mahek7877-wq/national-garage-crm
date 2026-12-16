import React, { useMemo, useState } from 'react'
import { Search, Wallet, HandCoins, Users, MessageCircle, ChevronDown, CircleDollarSign, Phone } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Input, Segmented, PageHeader, Stat, Empty, payTone, useUI, cn } from '../ui'
import { inr, fmtDate, normCar, reminderText, copyText, waLink, waNumber } from '../data'
import { useAuth } from '../App'

export default function Udhari() {
  const { jobsWithCalc, allPayments } = useStore()
  const nav = useNav()
  const { toast } = useUI()
  const { user } = useAuth()
  const { logWhatsApp } = useStore()
  const [tab, setTab] = useState('Pending Udhari')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const billed = jobsWithCalc.filter((j) => j.c.grand > 0)
  const totalPending = billed.reduce((s, j) => s + j.c.balance, 0)
  const totalCollected = allPayments.reduce((s, p) => s + Number(p.amount), 0)
  const pendingCustomers = new Set(billed.filter((j) => j.c.balance > 0).map((j) => j.mobile || j.owner)).size
  const list = useMemo(() => {
    const t = q.trim().toLowerCase(), nq = normCar(q)
    return billed.filter((j) => {
      const okTab = tab === 'All' || (tab === 'Pending Udhari' ? j.c.balance > 0 : tab === 'Partially Paid' ? j.c.payStatus === 'Partial Udhari' : j.c.payStatus === 'Fully Paid')
      const okQ = !t || j.owner.toLowerCase().includes(t) || (nq && normCar(j.carNo).includes(nq)) || (j.mobile || '').replace(/\s/g, '').includes(t.replace(/\s/g, ''))
      return okTab && okQ
    }).sort((a, b) => b.c.balance - a.c.balance || (b.entryDate || '').localeCompare(a.entryDate || ''))
  }, [billed, tab, q])
  const count = (f) => billed.filter(f).length
  return (
    <div>
      <PageHeader title="Udhari & Payments" sub="Customer advance, pending balance & collection ledger" />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Total Pending Receivable" value={inr(totalPending)} icon={Wallet} tone="rose" />
        <Stat label="Total Collected" value={inr(totalCollected)} icon={CircleDollarSign} tone="emerald" foot={`${allPayments.length} payments received`} />
        <Stat label="Pending Customers" value={pendingCustomers} icon={Users} tone="amber" />
      </div>
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between dark:border-slate-800">
          <Segmented value={tab} onChange={setTab} options={[
            { value: 'All', label: `All (${billed.length})` },
            { value: 'Pending Udhari', label: `Pending Udhari (${count((j) => j.c.balance > 0)})` },
            { value: 'Partially Paid', label: `Partially Paid (${count((j) => j.c.payStatus === 'Partial Udhari')})` },
            { value: 'Fully Paid', label: `Fully Paid (${count((j) => j.c.payStatus === 'Fully Paid')})` },
          ]} />
          <div className="relative md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Name / Mobile / Car No" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {!list.length ? <Empty icon={Wallet} title={tab === 'Pending Udhari' ? 'No pending udhari 🎉' : 'Nothing here'} /> : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {list.map((j) => {
              const pct = j.c.grand ? Math.min(100, (j.c.paid / j.c.grand) * 100) : 0
              const isOpen = open === j.id
              return (
                <div key={j.id}>
                  <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold">{j.owner}</p>
                        <button onClick={() => nav.history(j.carNo)} className="rounded border border-slate-300 bg-amber-50 px-1 text-[11px] font-extrabold text-slate-800 hover:bg-amber-100 dark:border-slate-600">{j.carNo}</button>
                        <Badge tone={payTone(j.c.payStatus)} dot>{j.c.payStatus}</Badge>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500"><Phone className="h-3 w-3" />{j.mobile} · {j.jobNo} · {fmtDate(j.entryDate)}{(j.waLog || []).some((l) => l.type === 'reminder') && <span className="ml-1 text-emerald-600">· reminded {fmtDate(j.waLog.filter((l) => l.type === 'reminder').slice(-1)[0].at.slice(0, 10))}</span>}</p>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs num"><span className="text-slate-500">Bill <b className="text-slate-800 dark:text-slate-200">{inr(j.c.grand)}</b></span><span className="text-slate-500">Paid <b className="text-emerald-600">{inr(j.c.paid)}</b></span></div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-rose-100 dark:bg-rose-500/15"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div>
                      <p className="mt-1 text-right text-xs num">Pending <b className={j.c.balance ? 'text-rose-600' : 'text-emerald-600'}>{inr(j.c.balance)}</b></p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {j.c.balance > 0 && <Button size="sm" variant="primary" icon={HandCoins} onClick={() => nav.pay(j.id)}>Receive Payment</Button>}
                      {j.c.balance > 0 && (waNumber(j.mobile).length >= 11
                        ? <a href={waLink(j.mobile, reminderText(j))} target="_blank" rel="noopener noreferrer" onClick={() => { logWhatsApp(j.id, 'reminder', user.name); toast(`WhatsApp opened for ${j.owner} — tap Send`, 'info') }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#1fb957] bg-[#25D366] px-2.5 text-xs font-semibold text-white hover:bg-[#1fb957]"><MessageCircle className="h-3.5 w-3.5" />WhatsApp Reminder</a>
                        : <Button size="sm" icon={MessageCircle} onClick={async () => toast((await copyText(reminderText(j))) ? 'No valid mobile — reminder copied instead' : 'Copy failed', 'info')}>Copy Reminder</Button>)}
                      <Button size="sm" variant="ghost" onClick={() => setOpen(isOpen ? null : j.id)}>History <ChevronDown className={cn('h-3.5 w-3.5 transition', isOpen && 'rotate-180')} /></Button>
                    </div>
                  </div>
                  {isOpen && (
                    <div className="bg-slate-50/70 px-4 pb-4 pt-1 animate-fadeIn dark:bg-slate-800/20">
                      <p className="mb-2 text-xs font-bold text-slate-500">Payment History Timeline</p>
                      {(j.payments || []).length ? (
                        <ol className="relative space-y-3 border-l-2 border-emerald-200 pl-4 dark:border-emerald-500/30">
                          {[...j.payments].sort((a, b) => a.date.localeCompare(b.date)).map((p) => (
                            <li key={p.id} className="relative text-xs">
                              <span className="absolute -left-[21px] top-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-500/20" />
                              <div className="flex flex-wrap justify-between gap-2"><span><b>{fmtDate(p.date)}</b> · {p.mode}{p.remark ? ` · ${p.remark}` : ''}</span><b className="num text-emerald-600">+{inr(p.amount)}</b></div>
                            </li>
                          ))}
                          <li className="relative text-xs">
                            <span className={cn('absolute -left-[21px] top-0.5 h-3 w-3 rounded-full', j.c.balance ? 'bg-rose-500' : 'bg-emerald-500')} />
                            <span className={j.c.balance ? 'font-bold text-rose-600' : 'font-bold text-emerald-600'}>{j.c.balance ? `Balance pending: ${inr(j.c.balance)}` : 'Fully settled ✓'}</span>
                          </li>
                        </ol>
                      ) : <p className="text-xs text-slate-400">No payments received yet — full amount {inr(j.c.grand)} pending.</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
