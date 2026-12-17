import React, { useMemo, useState } from 'react'
import { Plus, Search, Printer, FileText, MessageCircle, Trash2, Wallet, ClipboardList, ShieldCheck, Gauge, CalendarClock, BadgeCheck, CheckCheck, UserCheck, Receipt } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Input, Pills, PageHeader, Empty, Avatar, statusTone, payTone, useUI, Select, Segmented, SegmentBadge } from '../ui'
import { carName, JOB_STATUS, JOB_STATUS_LABEL, inr, km, fmtShort, normCar, whatsappSummary, copyText } from '../data'

export default function Jobs() {
  const { state, jobsWithCalc, deleteJob, setJobStatus } = useStore()
  const nav = useNav()
  const { toast, confirm } = useUI()
  const [tab, setTab] = useState('Active')
  const [q, setQ] = useState('')
  const [seg, setSeg] = useState('All')
  const counts = useMemo(() => Object.fromEntries(JOB_STATUS.map((s) => [s, jobsWithCalc.filter((j) => j.status === s).length])), [jobsWithCalc])
  const list = useMemo(() => {
    const t = q.trim().toLowerCase(), nq = normCar(q)
    return jobsWithCalc.filter((j) => {
      const okTab = tab === 'All' || (tab === 'Active' ? j.status !== 'Delivered' : tab === 'Approval' ? (j.quote?.status === 'Sent' || (j.extraWork || []).some((x) => x.status === 'Pending')) : j.status === tab)
      const okQ = !t || (nq && normCar(j.carNo).includes(nq)) || j.owner.toLowerCase().includes(t) || j.jobNo.toLowerCase().includes(t) || (j.mobile || '').replace(/\s/g, '').includes(t.replace(/\s/g, ''))
      return okTab && okQ && (seg === 'All' || j.segment === seg)
    }).sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || '') || (b.createdAt || 0) - (a.createdAt || 0))
  }, [jobsWithCalc, tab, q, seg])
  const tabs = [
    { value: 'Active', label: `Active (${jobsWithCalc.filter((j) => j.status !== 'Delivered').length})` },
    { value: 'All', label: `All (${jobsWithCalc.length})` },
    ...JOB_STATUS.map((s) => ({ value: s, label: `${JOB_STATUS_LABEL[s] || s} (${counts[s]})` })),
    { value: 'Approval', label: `Awaiting approval (${jobsWithCalc.filter((j) => j.quote?.status === 'Sent' || (j.extraWork || []).some((x) => x.status === 'Pending')).length})` },
  ]
  return (
    <div>
      <PageHeader title="Job Cards" sub="Track every car from intake to delivery" actions={<Button variant="primary" icon={Plus} onClick={() => nav.newJob()}>New Job Card</Button>} />
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
        <Segmented value={seg} onChange={setSeg} options={[{ value: 'All', label: 'All Cars' }, { value: 'Regular', label: `Regular (${jobsWithCalc.filter((j) => j.segment !== 'Premium').length})` }, { value: 'Premium', label: `★ Premium (${jobsWithCalc.filter((j) => j.segment === 'Premium').length})` }]} />
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Search car no, owner, mobile, job no…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        </div>
        <Pills value={tab} onChange={setTab} options={tabs} />
      </div>
      {!list.length ? <Card><Empty icon={ClipboardList} title="No job cards here" sub="Create a new job card to get started" action={<Button variant="primary" icon={Plus} onClick={() => nav.newJob()}>New Job Card</Button>} /></Card> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((j) => {
            const techs = (j.techIds || []).map((id) => state.techs.find((t) => t.id === id)).filter(Boolean)
            return (
              <Card key={j.id} className="p-4 transition hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button onClick={() => nav.history(j.carNo)} className="rounded-md border-2 border-slate-800 bg-amber-50 px-1.5 text-sm font-extrabold tracking-wide text-slate-900 hover:bg-amber-100 dark:border-slate-300">{j.carNo}</button>
                      <span className="text-xs font-semibold text-slate-400">{j.jobNo}</span>
                      <SegmentBadge segment={j.segment} />
                      {j.finalized && <Badge tone="emerald"><BadgeCheck className="h-3 w-3" />Final</Badge>}
                      {(j.extraWork || []).some((x) => x.status === 'Pending') && <Badge tone="rose" dot>Extra work · approval pending</Badge>}
                      {j.quote?.status === 'Sent' && <Badge tone="amber" dot>Quote awaiting approval</Badge>}
                      {j.quote?.status === 'Approved' && !j.finalized && <Badge tone="emerald">Quote approved</Badge>}
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold">{j.owner} <span className="font-normal text-slate-500">· {carName(j)} · {j.fuel}</span></p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold num">{inr(j.c.grand)}</p>
                    <Badge tone={payTone(j.c.payStatus)}>{j.c.balance > 0 ? `Due ${inr(j.c.balance)}` : j.c.payStatus}</Badge>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {j.faults.slice(0, 4).map((f) => <span key={f.name} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{f.name}</span>)}
                  {j.faults.length > 4 && <span className="text-[11px] text-slate-400">+{j.faults.length - 4} more</span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 num">
                  <span className="flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />In {fmtShort(j.entryDate)} → {fmtShort(j.deliveryDate)}</span>
                  <span className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" />{km(j.curKm)}</span>
                  {j.createdByName && <span className="flex items-center gap-1"><UserCheck className="h-3.5 w-3.5" />By {j.createdByName}</span>}
                  {(j.waLog || []).length > 0 && <span className="flex items-center gap-1 text-emerald-600"><CheckCheck className="h-3.5 w-3.5" />WhatsApp {[...new Set(j.waLog.map((l) => l.type === 'final' ? 'bill' : 'job card'))].join(' + ')}</span>}
                  {techs.length > 0 && <span className="flex items-center -space-x-1.5">{techs.map((t, i) => <Avatar key={t.id} name={t.name} tone={i} className="h-6 w-6 text-[9px] ring-2 ring-white dark:ring-slate-900" />)}<span className="pl-2.5">{techs.map((t) => t.name.split(' ')[0]).join(', ')}</span></span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Select value={j.status} onChange={(e) => { setJobStatus(j.id, e.target.value); toast(`${j.carNo} → ${JOB_STATUS_LABEL[e.target.value] || e.target.value}`, 'info') }}
                    options={JOB_STATUS.map((s) => ({ value: s, label: JOB_STATUS_LABEL[s] || s }))} className="h-8 w-auto text-xs font-semibold" />
                  <div className="ml-auto flex flex-wrap gap-1">
                    <Button size="sm" variant="soft" onClick={() => nav.openJob(j.id)}>Open</Button>
                    {j.c.balance > 0 && <Button size="sm" icon={Wallet} onClick={() => nav.pay(j.id)}>Collect</Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8" icon={Printer} title="Job Card & Inspection Sheet" onClick={() => nav.print(j.id, 'jobcard')} />
                    <Button size="sm" variant="ghost" className="h-8" icon={FileText} title="Quotation" onClick={() => nav.print(j.id, 'quote')}>Quote</Button>
                    <Button size="sm" variant="ghost" className="h-8" icon={Receipt} title="Final Bill" onClick={() => nav.print(j.id, 'invoice')}>Bill</Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600" icon={MessageCircle} title="Send on WhatsApp" onClick={() => nav.whatsapp(j.id, j.finalized ? 'final' : 'created')} />
                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:text-rose-600" icon={Trash2} title="Delete"
                      onClick={() => confirm({ title: 'Delete job card?', message: `${j.jobNo} (${j.carNo}) and its payments will be deleted. Auto-deducted parts are returned to stock.`, onYes: () => { deleteJob(j.id); toast('Job card deleted') } })} />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
