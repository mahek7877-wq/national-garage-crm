import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Car, ShieldCheck, Star, Send, BadgeCheck, UserCheck, Lock, ScanSearch, Wrench, Receipt, History, AlertTriangle, ChevronDown, Gauge, Undo2, Eraser, Trash2, Plus, Search, Save, Printer, FileText, MessageCircle, Check, Package, X, ChevronRight, ChevronLeft, Users, Fuel, Camera, ImagePlus, Clock, ThumbsUp, ThumbsDown, RefreshCw, CircleAlert } from 'lucide-react'
import { useStore } from '../store'
import { useNav, useAuth } from '../App'
import { Card, CardHeader, Badge, Button, Input, Select, Field, MoneyInput, Toggle, Segmented, Stepper, Avatar, useUI, statusTone, payTone, cn, SegmentBadge } from '../ui'
import { CarDiagram, FuelGauge } from '../visuals'
import { blankJob, calc, normCar, formatCar, inr, km, fmtDate, uid, MAKES, FUELS, CLAIM_STATUS, JOB_STATUS, JOB_STATUS_LABEL, ACCESSORIES, FAULTS, DAMAGE_TYPES, PAY_MODES, whatsappSummary, copyText, fuelLabel, SEGMENTS, segmentFor, PREMIUM_CHECKS, PREMIUM_FAULTS, REGULAR_MAKES, PREMIUM_MAKES, today, makeQuote, extraTotal } from '../data'
import { modelsFor, variantsFor } from '../models'
import { putPhoto, delPhoto, compressImage, usePhoto } from '../photos'

const TABS = [
  { id: 'vehicle', label: 'Mechanic & Vehicle', icon: Car },
  { id: 'inspect', label: 'Intake Inspection', icon: ScanSearch },
  { id: 'faults', label: 'Problems', icon: Wrench },
  { id: 'billing', label: 'Quotation & Bill', icon: Receipt },
  { id: 'team', label: 'Insurance', icon: ShieldCheck },
]

export default function JobEditor({ jobId, initialCar }) {
  const store = useStore()
  const { state, byCar, saveJob } = store
  const nav = useNav()
  const { toast } = useUI()
  const { user } = useAuth()
  const [d, setD] = useState(() => {
    const j = jobId && state.jobs.find((x) => x.id === jobId)
    return j ? JSON.parse(JSON.stringify(j)) : {
      ...blankJob(), carNo: initialCar ? formatCar(initialCar) : '', createdBy: user.id, createdByName: user.name,
      techIds: user.role === 'Mechanic' && user.techId ? [user.techId] : [],
    }
  })
  const [tab, setTabRaw] = useState('vehicle')
  const [dirty, setDirty] = useState(false)
  const topRef = useRef(null)
  const filledFor = useRef(jobId ? normCar(d.carNo) : '')
  const up = (patch) => { setD((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })); setDirty(true) }
  const c = calc(d)
  // switching tabs: bring the tab bar into view only if the user had scrolled past it (no random jumps)
  const setTab = (id) => {
    setTabRaw(id)
    const el = topRef.current
    if (el) { const y = el.getBoundingClientRect().top + window.scrollY - 64; if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' }) }
  }

  // ----- returning vehicle -----
  const key = normCar(d.carNo)
  const prevVisits = useMemo(() => key.length >= 6 ? (byCar[key] || []).filter((v) => v.id !== d.id && (!d.entryDate || v.entryDate <= d.entryDate)) : [], [byCar, key, d.id, d.entryDate])
  const last = prevVisits[0]
  useEffect(() => {
    if (!last || filledFor.current === key || d.id) return
    filledFor.current = key
    setD((x) => ({ ...x, owner: last.owner, mobile: last.mobile, address: last.address, make: last.make, model: last.model, variant: last.variant || '', fuel: last.fuel, segment: last.segment || segmentFor(last.make), prevKm: last.curKm, interval: last.interval || 10000 }))
    toast('Returning vehicle — owner & car details auto-filled', 'info')
  }, [last, key]) // eslint-disable-line

  // save(close, patch, opts) — opts.wa: {kind, ref} popup to open after save, or false for none
  const save = (close, patch = {}, opts = {}) => {
    if (!d.techIds.length) { setTab('vehicle'); toast('Assign at least one mechanic to start the job card', 'error'); return null }
    if (normCar(d.carNo).length < 4) { setTab('vehicle'); toast('Enter car registration number', 'error'); return null }
    if (!d.owner.trim()) { setTab('vehicle'); toast('Enter owner name', 'error'); return null }
    const isNew = !d.id
    const merged = { ...d, ...patch }
    const nextKm = Number(merged.curKm) ? Number(merged.curKm) + Number(merged.interval || 0) : merged.nextKm
    const saved = saveJob({ ...merged, carNo: formatCar(merged.carNo), nextKm, createdBy: d.createdBy || user.id, createdByName: d.createdByName || user.name })
    setD(JSON.parse(JSON.stringify(saved)))
    setDirty(false)
    if (!opts.quiet) toast(`${saved.jobNo} ${patch.finalized ? 'final bill submitted' : 'saved'}${merged.autoDeduct && merged.parts.some((p) => p.partId) ? ' · stock updated' : ''}`)
    if (close) nav.go('jobs')
    const wa = opts.wa !== undefined ? opts.wa : patch.finalized ? { kind: 'final' } : isNew ? { kind: 'created' } : null
    if (wa) setTimeout(() => nav.whatsapp(saved.id, wa.kind, wa.ref), 60)
    return saved
  }
  const finalize = () => {
    if (calc(d).grand <= 0) { setTab('billing'); return toast('Add parts or labour before final submit', 'error') }
    if ((d.extraWork || []).some((x) => x.status === 'Pending')) { setTab('billing'); return toast('Extra work is still waiting for customer approval', 'error') }
    save(false, { finalized: true, finalizedAt: today(), finalizedBy: user.name, status: d.status === 'Delivered' ? 'Delivered' : 'Ready for Delivery' })
  }
  const tabIdx = TABS.findIndex((t) => t.id === tab)
  const pendingExtra = (d.extraWork || []).filter((x) => x.status === 'Pending')
  const quote = d.quote

  return (
    <div className="animate-fadeIn">
      {/* top bar */}
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" icon={ArrowLeft} onClick={() => nav.go('jobs')} aria-label="Back" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">{d.id ? `Job Card ${d.jobNo}` : 'New Job Card'}</h1>
            {d.carNo && <span className="rounded-md border-2 border-slate-800 bg-amber-50 px-1.5 text-sm font-extrabold tracking-wide text-slate-900 dark:border-slate-300">{formatCar(d.carNo)}</span>}
            <SegmentBadge segment={d.segment} />
            {d.finalized && <Badge tone="emerald"><BadgeCheck className="h-3 w-3" />Final bill submitted</Badge>}
            {dirty && <Badge tone="amber" dot>Unsaved</Badge>}
          </div>
          <p className="text-xs text-slate-500">{d.id ? `Created ${fmtDate(d.entryDate)} by ${d.createdByName || '—'}` : 'Start by assigning the mechanic — billing updates live'}</p>
        </div>
        {d.id && (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" icon={Printer} onClick={() => { if (dirty) save(false, {}, { wa: false, quiet: true }); nav.print(d.id, 'jobcard') }}>Job Card</Button>
            <Button size="sm" icon={FileText} onClick={() => { if (dirty) save(false, {}, { wa: false, quiet: true }); nav.print(d.id, 'quote') }}>Quotation</Button>
            <Button size="sm" icon={Receipt} onClick={() => { if (dirty) save(false, {}, { wa: false, quiet: true }); nav.print(d.id, 'invoice') }}>Final Bill</Button>
            <Button size="sm" variant="wa" icon={MessageCircle} onClick={() => { if (dirty) save(false, {}, { wa: false, quiet: true }); nav.whatsapp(d.id, d.finalized ? 'final' : quote && quote.status !== 'Approved' ? 'quote' : 'created') }}>WhatsApp</Button>
          </div>
        )}
      </div>

      {/* status pipeline */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
        {JOB_STATUS.map((st, i) => {
          const idx = JOB_STATUS.indexOf(d.status)
          return (
            <button key={st} onClick={() => up({ status: st })}
              className={cn('flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                st === d.status ? 'border-indigo-600 bg-indigo-600 text-white' : i < idx ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300' : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900')}>
              {i < idx ? <Check className="h-3 w-3" /> : <span className="text-[10px] opacity-70">{i + 1}</span>}{JOB_STATUS_LABEL[st] || st}
            </button>
          )
        })}
      </div>

      {/* alerts */}
      {pendingExtra.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1"><b>Extra work waiting for customer approval:</b> {pendingExtra.map((x) => `${x.title} (${inr(extraTotal(x))})`).join(', ')}</span>
          <Button size="sm" onClick={() => setTab('billing')}>Review</Button>
        </div>
      )}
      {quote && quote.status === 'Sent' && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <Clock className="h-4 w-4 shrink-0" /><span className="flex-1">Quotation of <b>{inr(quote.totals?.grand)}</b> sent {fmtDate(quote.sentAt?.slice(0, 10))} — waiting for customer approval.</span>
          <Button size="sm" onClick={() => setTab('billing')}>Mark approval</Button>
        </div>
      )}

      {/* tabs */}
      <div ref={topRef} />
      <div className="sticky top-16 z-30 -mx-3 mb-4 border-b border-slate-200/70 bg-[#F8FAFC]/95 px-3 backdrop-blur-md sm:-mx-6 sm:px-6 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex gap-1 overflow-x-auto scrollbar-none py-2">
          {TABS.map((t, i) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn('flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition',
                tab === t.id ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25' : 'text-slate-500 hover:bg-white hover:text-slate-800 dark:hover:bg-slate-900 dark:hover:text-slate-200')}>
              <span className={cn('grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold', tab === t.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-800')}>{i + 1}</span>
              {t.label}
              {t.id === 'faults' && d.faults.length > 0 && <span className={cn('rounded-full px-1.5 text-[10px]', tab === t.id ? 'bg-white/20' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300')}>{d.faults.length}</span>}
              {t.id === 'inspect' && (d.damages.length + (d.photos || []).length) > 0 && <span className={cn('rounded-full px-1.5 text-[10px]', tab === t.id ? 'bg-white/20' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300')}>{[d.damages.length ? `${d.damages.length} pin${d.damages.length > 1 ? 's' : ''}` : '', (d.photos || []).length ? `${d.photos.length} photo${d.photos.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}</span>}
              {t.id === 'billing' && pendingExtra.length > 0 && <span className="h-2 w-2 rounded-full bg-rose-500" />}
              {t.id === 'team' && <span className={cn('text-[10px] font-medium', tab === t.id ? 'text-white/70' : 'text-slate-400')}>{d.insurance?.enabled ? 'Claim' : 'optional'}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          {tab === 'vehicle' && <><StartTeam d={d} up={up} /><VehicleTab d={d} up={up} prevVisits={prevVisits} last={last} /></>}
          {tab === 'inspect' && <InspectTab d={d} up={up} />}
          {tab === 'faults' && <FaultsTab d={d} up={up} />}
          {tab === 'billing' && <BillingTab d={d} up={up} save={save} />}
          {tab === 'team' && <TeamTab d={d} up={up} />}
          <div className="flex justify-between pt-1">
            <Button icon={ChevronLeft} disabled={tabIdx === 0} onClick={() => setTab(TABS[tabIdx - 1].id)}>Back</Button>
            {tabIdx < TABS.length - 1
              ? <Button variant="soft" onClick={() => setTab(TABS[tabIdx + 1].id)}>Next: {TABS[tabIdx + 1].label}<ChevronRight className="h-4 w-4" /></Button>
              : <Button variant="primary" icon={Save} onClick={() => save(true)}>Save & Close</Button>}
          </div>
        </div>
        <div className="lg:sticky lg:top-[136px] lg:self-start lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto lg:overscroll-contain rounded-2xl">
          <Summary d={d} up={up} c={c} onSave={save} onFinalize={finalize} />
        </div>
      </div>
      {/* mobile sticky save */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <div className="min-w-0 flex-1"><p className="text-[11px] text-slate-500">Grand Total · Due {inr(c.balance)}</p><p className="text-lg font-extrabold num">{inr(c.grand)}</p></div>
        <Button variant="primary" icon={Save} onClick={() => save(false)}>Save</Button>
      </div>
      <div className="h-16 lg:hidden" />
    </div>
  )
}

// ---------------- Vehicle Tab ----------------
function VehicleTab({ d, up, prevVisits, last }) {
  const [open, setOpen] = useState(false)
  const pendingPrev = prevVisits.reduce((s, v) => s + v.c.balance, 0)
  const overdue = last && Number(d.curKm) > Number(last.nextKm)
  const custom = ![5000, 10000].includes(Number(d.interval))
  const [customMode, setCustomMode] = useState(custom)
  const nextKm = Number(d.curKm) ? Number(d.curKm) + Number(d.interval || 0) : 0
  const nav = useNav()
  return (
    <>
      <Card>
        <CardHeader title="Vehicle & Owner" sub="Type the registration number — past records are checked automatically" icon={Car} />
        <div className="space-y-4 px-5 pb-5">
          <Field label="Car Registration Number">
            <Input value={d.carNo} onChange={(e) => up({ carNo: e.target.value.toUpperCase() })} onBlur={() => d.carNo && up({ carNo: formatCar(d.carNo) })}
              placeholder="MH 12 AB 1234" className="h-12 text-lg font-extrabold tracking-wider uppercase" />
          </Field>
          {last && (
            <div className="overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white animate-zoomIn dark:border-indigo-500/30 dark:from-indigo-500/10 dark:to-slate-900">
              <div className="flex flex-wrap items-center gap-2 px-4 pt-3.5">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-white"><History className="h-4 w-4" /></span>
                <p className="text-sm font-extrabold text-indigo-900 dark:text-indigo-200">Returning Vehicle History</p>
                <Badge tone="indigo">{prevVisits.length} previous visit{prevVisits.length > 1 ? 's' : ''}</Badge>
                {pendingPrev > 0 && <Badge tone="rose" dot><AlertTriangle className="h-3 w-3" />Pending Udhari {inr(pendingPrev)}</Badge>}
                <button className="ml-auto text-xs font-semibold text-indigo-600 hover:underline" onClick={() => nav.history(d.carNo)}>Full history →</button>
              </div>
              <div className="grid grid-cols-2 gap-3 px-4 py-3 sm:grid-cols-4">
                <div><p className="text-[11px] text-slate-500">Previous Visit</p><p className="text-sm font-bold">{fmtDate(last.entryDate)}</p></div>
                <div><p className="text-[11px] text-slate-500">Previous Odometer</p><p className="text-sm font-bold num">{km(last.curKm)}</p></div>
                <div><p className="text-[11px] text-slate-500">Next Service Due</p><p className="text-sm font-bold num">{km(last.nextKm)}</p></div>
                <div><p className="text-[11px] text-slate-500">Service Status</p>{Number(d.curKm) ? (overdue ? <Badge tone="rose" dot>Service Overdue +{(Number(d.curKm) - last.nextKm).toLocaleString('en-IN')} km</Badge> : <Badge tone="emerald" dot>On schedule</Badge>) : <span className="text-xs text-slate-400">Enter current KM</span>}</div>
              </div>
              <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between border-t border-indigo-100 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50/60 dark:border-indigo-500/20 dark:text-indigo-300">
                Parts replaced & work done in previous visits <ChevronDown className={cn('h-4 w-4 transition', open && 'rotate-180')} />
              </button>
              {open && (
                <div className="space-y-2 px-4 pb-4 animate-fadeIn">
                  {prevVisits.map((v) => (
                    <div key={v.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex flex-wrap justify-between gap-2"><b>{v.jobNo} · {fmtDate(v.entryDate)} · {km(v.curKm)}</b><Badge tone={payTone(v.c.payStatus)}>{v.c.balance ? `Due ${inr(v.c.balance)}` : v.c.payStatus}</Badge></div>
                      <p className="mt-1.5 text-slate-600 dark:text-slate-300"><span className="font-semibold">Work:</span> {v.faults.map((f) => f.name).join(', ') || '—'}</p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300"><span className="font-semibold">Parts:</span> {v.parts.map((p) => `${p.name} ×${p.qty}`).join(', ') || '—'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Owner Name"><Input value={d.owner} onChange={(e) => up({ owner: e.target.value })} placeholder="e.g. Rajesh Kulkarni" /></Field>
            <Field label="Mobile Number"><Input value={d.mobile} inputMode="tel" onChange={(e) => up({ mobile: e.target.value })} placeholder="98XXX XXXXX" /></Field>
          </div>
          <Field label="Address"><Input value={d.address} onChange={(e) => up({ address: e.target.value })} placeholder="Area, City" /></Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Car Make"><Select value={d.make} onChange={(e) => up({ make: e.target.value, segment: segmentFor(e.target.value) })} options={[...REGULAR_MAKES.map((m) => ({ value: m, label: m })), ...PREMIUM_MAKES.map((m) => ({ value: m, label: `★ ${m} (Premium)` }))]} /></Field>
            <Field label="Model" hint={`${modelsFor(d.make).length} ${d.make} models — type or pick`}>
              <Input value={d.model} list="ng-models" onChange={(e) => up({ model: e.target.value })} placeholder={modelsFor(d.make)[0] ? `e.g. ${modelsFor(d.make)[Math.min(5, modelsFor(d.make).length - 1)]}` : 'Model'} />
              <datalist id="ng-models">{modelsFor(d.make).map((m) => <option key={m} value={m} />)}</datalist>
            </Field>
            <Field label="Variant / Trim">
              <Input value={d.variant || ''} list="ng-variants" onChange={(e) => up({ variant: e.target.value })} placeholder={`e.g. ${variantsFor(d.make)[2] || 'Top'}`} />
              <datalist id="ng-variants">{variantsFor(d.make).map((m) => <option key={m} value={m} />)}</datalist>
            </Field>
          </div>
          {modelsFor(d.make).length > 0 && (
            <div className="-mt-1 flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
              {modelsFor(d.make).slice(0, 14).map((m) => (
                <button key={m} type="button" onClick={() => up({ model: m })} className={cn('shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition', d.model === m ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300')}>{m}</button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-4">
            <Field label="Fuel Type"><Segmented value={d.fuel} onChange={(v) => up({ fuel: v })} options={FUELS} /></Field>
            <Field label="Car Category" hint="Premium adds luxury-car inspection & problem list">
              <Segmented value={d.segment} onChange={(v) => up({ segment: v })} options={[{ value: 'Regular', label: 'Regular Car' }, { value: 'Premium', label: '★ Premium Car' }]} />
            </Field>
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader title="Odometer & Next Service" icon={Gauge} />
        <div className="px-5 pb-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Previous KM" hint={last ? 'Auto-filled from last visit' : 'Manual entry'}><Input type="number" className="num" value={d.prevKm} onChange={(e) => up({ prevKm: e.target.value })} placeholder="0" /></Field>
            <Field label="Current KM" hint={Number(d.prevKm) && Number(d.curKm) ? `${(Number(d.curKm) - Number(d.prevKm)).toLocaleString('en-IN')} km since last visit` : ''}><Input type="number" className="num font-bold" value={d.curKm} onChange={(e) => up({ curKm: e.target.value })} placeholder="Odometer reading" /></Field>
            <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-500/10">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">Next Service Due</p>
              <p className="text-xl font-extrabold num text-indigo-800 dark:text-indigo-200">{nextKm ? km(nextKm) : '—'}</p>
            </div>
          </div>
          <p className="mb-2 mt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">Next Service Interval</p>
          <div className="flex flex-wrap items-center gap-2">
            {[5000, 10000].map((n) => (
              <button key={n} type="button" onClick={() => { setCustomMode(false); up({ interval: n }) }}
                className={cn('rounded-full border px-4 py-2 text-sm font-bold transition num', !customMode && Number(d.interval) === n ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900')}>+{n.toLocaleString('en-IN')} KM</button>
            ))}
            <button type="button" onClick={() => setCustomMode(true)}
              className={cn('rounded-full border px-4 py-2 text-sm font-bold transition', customMode ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900')}>Custom KM</button>
            {customMode && <Input type="number" className="w-36 num animate-fadeIn" value={d.interval} onChange={(e) => up({ interval: Number(e.target.value) })} placeholder="e.g. 7500" />}
          </div>
        </div>
      </Card>
    </>
  )
}

// ---------------- Team Tab ----------------
function TeamTab({ d, up }) {
  const { state } = useStore()
  const ins = d.insurance
  const setIns = (patch) => up({ insurance: { ...ins, ...patch } })
  return (
    <>
      <Card>
        <CardHeader title="Insurance Claim" sub="Optional — only if the repair goes through the customer's insurance" icon={ShieldCheck} />
        <div className="px-5 pb-5">
          <Segmented className="w-full sm:w-auto" value={ins.enabled ? 'ins' : 'cash'} onChange={(v) => setIns({ enabled: v === 'ins' })}
            options={[{ value: 'cash', label: 'Non-Insurance (Cash / Self-Pay)' }, { value: 'ins', label: 'Insurance Claim' }]} />
          <div className={cn('grid transition-all duration-300', ins.enabled ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0')}>
            <div className="overflow-hidden">
              <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-500/30 dark:bg-violet-500/5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Insurance Company"><Input value={ins.company} onChange={(e) => setIns({ company: e.target.value })} placeholder="e.g. ICICI Lombard" list="ins-cos" /></Field>
                  <datalist id="ins-cos">{['ICICI Lombard', 'Bajaj Allianz', 'HDFC ERGO', 'Tata AIG', 'New India Assurance', 'United India Insurance', 'Reliance General', 'SBI General', 'Digit Insurance'].map((x) => <option key={x} value={x} />)}</datalist>
                  <Field label="Policy Number"><Input value={ins.policy} onChange={(e) => setIns({ policy: e.target.value })} /></Field>
                  <Field label="Claim Number"><Input value={ins.claim} onChange={(e) => setIns({ claim: e.target.value })} /></Field>
                  <Field label="Surveyor Name"><Input value={ins.surveyor} onChange={(e) => setIns({ surveyor: e.target.value })} /></Field>
                  <Field label="Surveyor Mobile"><Input value={ins.surveyorMobile} inputMode="tel" onChange={(e) => setIns({ surveyorMobile: e.target.value })} /></Field>
                </div>
                <p className="mb-2 mt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">Claim Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {CLAIM_STATUS.map((s, i) => {
                    const idx = CLAIM_STATUS.indexOf(ins.status)
                    return (
                      <button key={s} onClick={() => setIns({ status: s })}
                        className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition', s === ins.status ? 'border-violet-600 bg-violet-600 text-white' : i < idx ? 'border-violet-200 bg-violet-100 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300' : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900')}>
                        {i < idx && <Check className="h-3 w-3" />}{s}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </>
  )
}

// ---------------- Inspection Tab ----------------
function InspectTab({ d, up }) {
  const [tool, setTool] = useState('D')
  const [active, setActive] = useState(null)
  const { toast } = useUI()
  const { user } = useAuth()
  const add = ({ x, y }) => {
    const id = uid(); up((s) => ({ damages: [...s.damages, { id, x, y, type: tool, note: '' }] })); setActive(id)
    // focus the new note field without scrolling the page
    setTimeout(() => document.getElementById('dmg-' + id)?.focus({ preventScroll: true }), 30)
  }
  const addPhotos = async (files, pinId = '') => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    const added = []
    for (const f of list) {
      try { const id = 'ph_' + uid(); await putPhoto(id, await compressImage(f)); added.push({ id, pinId, note: '', at: new Date().toISOString(), by: user.name }) } catch (e) { toast('Could not read one photo', 'error') }
    }
    if (added.length) { up((s) => ({ photos: [...(s.photos || []), ...added] })); toast(`${added.length} photo${added.length > 1 ? 's' : ''} added — save the job card to keep them`) }
  }
  const setNote = (id, note) => up((s) => ({ damages: s.damages.map((x) => x.id === id ? { ...x, note } : x) }))
  return (
    <>
      <Card>
        <CardHeader title="Fuel Level at Intake" sub={`Marked: ${fuelLabel(d.fuelLevel)}`} icon={Fuel} />
        <div className="px-5 pb-5"><FuelGauge value={d.fuelLevel} onChange={(v) => up({ fuelLevel: v })} /></div>
      </Card>
      <Card>
        <CardHeader title="Dent & Damage Marker" sub="Pick a type, then tap anywhere on the car" icon={ScanSearch}
          right={<div className="flex gap-1"><Button size="sm" icon={Undo2} disabled={!d.damages.length} onClick={() => up((s) => ({ damages: s.damages.slice(0, -1) }))}>Undo</Button><Button size="sm" icon={Eraser} disabled={!d.damages.length} onClick={() => up({ damages: [] })}>Clear All</Button></div>} />
        <div className="px-5 pb-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {DAMAGE_TYPES.map((t) => (
              <button key={t.key} onClick={() => setTool(t.key)}
                className={cn('flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition', tool === t.key ? 'text-white shadow-sm' : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300')}
                style={tool === t.key ? { background: t.color, borderColor: t.color } : {}}>
                <span className="grid h-5 w-5 place-items-center rounded-full text-[10px] text-white" style={{ background: tool === t.key ? 'rgba(255,255,255,.25)' : t.color }}>{t.key}</span>{t.label}
              </button>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
            <div className="mx-auto w-full max-w-[260px] rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/40">
              <CarDiagram damages={d.damages} onAdd={add} interactive activeId={active} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">Marked Damages ({d.damages.length})</p>
              {!d.damages.length && <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-700">Tap on the car diagram to drop a numbered pin</p>}
              <div className="space-y-2">
                {d.damages.map((x, i) => {
                  const t = DAMAGE_TYPES.find((y) => y.key === x.type)
                  return (
                    <div key={x.id} className={cn('flex items-center gap-2 rounded-xl border p-2 transition', active === x.id ? 'border-indigo-300 bg-indigo-50/50 dark:border-indigo-500/40 dark:bg-indigo-500/5' : 'border-slate-200 dark:border-slate-800')}>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: t.color }}>{i + 1}</span>
                      <select value={x.type} onChange={(e) => up((s) => ({ damages: s.damages.map((y) => y.id === x.id ? { ...y, type: e.target.value } : y) }))} className="h-9 rounded-lg border border-slate-200 bg-transparent px-1.5 text-xs font-semibold dark:border-slate-700">
                        {DAMAGE_TYPES.map((y) => <option key={y.key} value={y.key}>{y.label}</option>)}
                      </select>
                      <Input id={'dmg-' + x.id} className="h-9" value={x.note} onFocus={() => setActive(x.id)} onChange={(e) => setNote(x.id, e.target.value)} placeholder={`e.g. Left door ${t.label.toLowerCase()}`} />
                      <PhotoPick onFiles={(f) => addPhotos(f, x.id)} capture title={`Photo of damage ${i + 1}`}>
                        <span className="relative grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700"><Camera className="h-4 w-4" />{(d.photos || []).some((p) => p.pinId === x.id) && <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-indigo-600 text-[9px] font-bold text-white">{d.photos.filter((p) => p.pinId === x.id).length}</span>}</span>
                      </PhotoPick>
                      <button className="p-1.5 text-slate-400 hover:text-rose-600" onClick={() => up((s) => ({ damages: s.damages.filter((y) => y.id !== x.id) }))} aria-label="Remove"><X className="h-4 w-4" /></button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </Card>
      <PhotosCard d={d} up={up} addPhotos={addPhotos} />
      {d.segment === 'Premium' && (
        <Card className="overflow-hidden border-amber-200 dark:border-amber-500/30">
          <div className="premium-chip px-5 py-2 text-xs font-extrabold tracking-wide">★ PREMIUM CAR INSPECTION</div>
          <CardHeader title="Luxury features & electronics" sub={`${PREMIUM_CHECKS.filter((a) => d.premiumChecks?.[a]).length}/${PREMIUM_CHECKS.length} checked OK`} icon={Star} />
          <div className="grid gap-x-6 gap-y-3 px-5 pb-5 sm:grid-cols-2">
            {PREMIUM_CHECKS.map((a) => <Toggle key={a} label={a} checked={!!d.premiumChecks?.[a]} onChange={(v) => up({ premiumChecks: { ...(d.premiumChecks || {}), [a]: v } })} />)}
          </div>
        </Card>
      )}
      <Card>
        <CardHeader title="Intake Accessories Checklist" sub={`${Object.values(d.accessories).filter(Boolean).length}/${ACCESSORIES.length} items received`} icon={Check} />
        <div className="grid gap-x-6 gap-y-3 px-5 pb-5 sm:grid-cols-2">
          {ACCESSORIES.map((a) => <Toggle key={a} label={a} checked={!!d.accessories[a]} onChange={(v) => up({ accessories: { ...d.accessories, [a]: v } })} />)}
        </div>
      </Card>
    </>
  )
}

// ---------------- Faults Tab ----------------
function FaultsTab({ d, up }) {
  const [custom, setCustom] = useState('')
  const has = (n) => d.faults.some((f) => f.name === n)
  const toggle = (n) => up({ faults: has(n) ? d.faults.filter((f) => f.name !== n) : [...d.faults, { name: n, labour: 0 }] })
  const addCustom = () => { const n = custom.trim(); if (!n || has(n)) return; up({ faults: [...d.faults, { name: n, labour: 0, custom: true }] }); setCustom('') }
  const allListed = [...Object.values(FAULTS).flat(), ...(d.segment === 'Premium' ? PREMIUM_FAULTS : [])]
  return (
    <>
      <Card>
        <CardHeader title="Faults & Problems" sub="Tap chips to add them to the job card" icon={Wrench} right={<Badge tone="indigo">{d.faults.length} selected</Badge>} />
        <div className="space-y-4 px-5 pb-5">
          {Object.entries(d.segment === 'Premium' ? { '★ Premium Car': PREMIUM_FAULTS, ...FAULTS } : FAULTS).map(([cat, list]) => (
            <div key={cat}>
              <p className="mb-2 text-xs font-bold text-slate-500">{cat}</p>
              <div className="flex flex-wrap gap-2">
                {list.map((n) => {
                  const on = has(n)
                  return (
                    <button key={n} onClick={() => toggle(n)}
                      className={cn('flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition active:scale-95', on ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20' : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300')}>
                      {on ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 opacity-50" />}{n}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <div>
            <p className="mb-2 text-xs font-bold text-slate-500">Custom Problem</p>
            <div className="flex gap-2">
              <Input value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCustom()} placeholder="e.g. Sunroof leaking water" />
              <Button variant="soft" icon={Plus} onClick={addCustom}>Add</Button>
            </div>
            {d.faults.filter((f) => !allListed.includes(f.name)).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {d.faults.filter((f) => !allListed.includes(f.name)).map((f) => (
                  <span key={f.name} className="flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-[13px] font-semibold text-white">{f.name}<button onClick={() => toggle(f.name)} aria-label="Remove"><X className="h-3.5 w-3.5" /></button></span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
      {d.faults.length > 0 && <LabourCard d={d} up={up} />}
    </>
  )
}

function LabourCard({ d, up }) {
  return (
    <Card>
      <CardHeader title="Manual Labour Cost" sub="Enter labour charge for each problem" icon={Wrench} right={<span className="text-sm font-extrabold num">{inr(calc(d).labourTotal)}</span>} />
      <div className="divide-y divide-slate-100 px-5 pb-3 dark:divide-slate-800">
        {d.faults.map((f, i) => (
          <div key={f.name} className="flex items-center gap-3 py-2.5">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-500 dark:bg-slate-800">{i + 1}</span>
            <p className="min-w-0 flex-1 truncate text-sm font-medium">{f.name}</p>
            <MoneyInput className="w-32" value={f.labour || ''} placeholder="0" onChange={(v) => up({ faults: d.faults.map((x) => x.name === f.name ? { ...x, labour: v } : x) })} />
            <button className="p-1 text-slate-400 hover:text-rose-600" onClick={() => up({ faults: d.faults.filter((x) => x.name !== f.name) })} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </Card>
  )
}

// ---------------- Billing Tab ----------------
function BillingTab({ d, up, save }) {
  const [mode, setMode] = useState(d.finalized || d.quote?.status === 'Approved' ? 'bill' : 'quote')
  return (
    <>
      <Card className="p-3">
        <Segmented className="w-full" value={mode} onChange={setMode} options={[
          { value: 'quote', label: `① Quotation${d.quote ? ` · ${d.quote.status}` : ''}` },
          { value: 'bill', label: `② Final Bill${d.finalized ? ' · Submitted' : ''}` },
        ]} />
        <p className="mt-2 px-1 text-[11px] text-slate-500">{mode === 'quote' ? 'Estimate before work starts — send it to the customer and record their approval.' : 'Actual bill after work — add any extra work (needs customer approval), then Final Submit.'}</p>
      </Card>
      {mode === 'quote' ? <QuotePanel d={d} save={save} /> : <ExtraWorkPanel d={d} up={up} save={save} />}
      <PartsCard d={d} up={up} />
      {d.faults.length > 0 ? <LabourCard d={d} up={up} /> : (
        <Card className="p-4 text-sm text-slate-500">No labour yet — select problems in the <b>Problems</b> tab to enter labour charges.</Card>
      )}
    </>
  )
}

function QuotePanel({ d, save }) {
  const { user } = useAuth()
  const nav = useNav()
  const [via, setVia] = useState('WhatsApp reply')
  const q = d.quote
  const cur = calc(d)
  const iso = () => new Date().toISOString()
  const send = () => {
    if (cur.grand <= 0) return save && null
    const nq = { ...makeQuote(d, user.name), status: 'Sent', sentAt: iso() }
    save(false, { quote: nq }, { wa: { kind: 'quote' }, quiet: true })
  }
  const mark = (status) => save(false, { quote: { ...q, status, respondedAt: iso(), via }, status: status === 'Approved' && d.status === 'Pending Estimate' ? 'In Progress' : d.status }, { wa: false })
  const changed = q && Math.round(q.totals?.grand || 0) !== cur.grand
  const tone = { Draft: 'slate', Sent: 'amber', Approved: 'emerald', Rejected: 'rose' }[q?.status] || 'slate'
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Quotation / Estimate" sub={q ? `Made ${new Date(q.at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} by ${q.by}` : 'Uses the parts & labour below'} icon={FileText}
        right={q ? <Badge tone={tone} dot>{q.status === 'Sent' ? 'Waiting approval' : q.status}</Badge> : <Badge tone="slate">Not sent</Badge>} />
      <div className="space-y-3 px-5 pb-5">
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/40">
          <div><p className="text-[11px] text-slate-500">Parts</p><p className="font-bold num">{inr(q ? q.totals.partsTotal : cur.partsTotal)}</p></div>
          <div><p className="text-[11px] text-slate-500">Labour</p><p className="font-bold num">{inr(q ? q.totals.labourTotal : cur.labourTotal)}</p></div>
          <div><p className="text-[11px] text-slate-500">Estimate</p><p className="font-extrabold num text-indigo-600">{inr(q ? q.totals.grand : cur.grand)}</p></div>
        </div>
        {changed && <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200"><CircleAlert className="h-4 w-4 shrink-0" />Items changed since this quotation (now {inr(cur.grand)}). Update & resend if the customer must approve the new amount.</p>}
        {q?.status === 'Sent' && (
          <div className="rounded-xl border border-amber-200 p-3 dark:border-amber-500/30">
            <p className="mb-2 text-xs font-bold">Customer response</p>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={via} onChange={(e) => setVia(e.target.value)} options={['WhatsApp reply', 'Phone call', 'In person', 'SMS']} className="h-9 w-auto text-xs" />
              <Button size="sm" variant="success" icon={ThumbsUp} onClick={() => mark('Approved')}>Approved</Button>
              <Button size="sm" icon={ThumbsDown} className="text-rose-600" onClick={() => mark('Rejected')}>Rejected</Button>
            </div>
          </div>
        )}
        {q && q.status !== 'Sent' && q.respondedAt && <p className="text-xs text-slate-500">{q.status} on {new Date(q.respondedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · via {q.via}</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant={q ? 'secondary' : 'brand'} icon={q ? RefreshCw : Send} disabled={cur.grand <= 0} onClick={send}>{q ? 'Update & Resend Quotation' : 'Send Quotation for Approval'}</Button>
          {q && d.id && <Button variant="wa" icon={MessageCircle} onClick={() => nav.whatsapp(d.id, 'quote')}>WhatsApp</Button>}
          {q && d.id && <Button icon={Printer} onClick={() => nav.print(d.id, 'quote')}>Quotation PDF</Button>}
        </div>
        {cur.grand <= 0 && <p className="text-[11px] text-slate-400">Add parts or labour below to make a quotation.</p>}
      </div>
    </Card>
  )
}

function ExtraWorkPanel({ d, up, save }) {
  const { state } = useStore()
  const { user } = useAuth()
  const nav = useNav()
  const { toast } = useUI()
  const blank = { title: '', reason: '', labour: '', parts: [] }
  const [f, setF] = useState(blank)
  const [open, setOpen] = useState(false)
  const [pl, setPl] = useState({ partId: '', name: '', qty: 1, price: '' })
  const list = d.extraWork || []
  const addLine = () => {
    const inv = state.parts.find((p) => p.id === pl.partId)
    const name = inv ? inv.name : pl.name.trim()
    if (!name) return
    setF({ ...f, parts: [...f.parts, { id: uid(), partId: inv?.id || null, name, qty: Number(pl.qty) || 1, price: Number(pl.price) || inv?.sell || 0 }] })
    setPl({ partId: '', name: '', qty: 1, price: '' })
  }
  const submit = () => {
    if (!f.title.trim()) return toast('Write what extra work is needed', 'error')
    // include a part that was typed but not yet added with "+ Part"
    const inv = state.parts.find((p) => p.id === pl.partId)
    const pending = (inv || pl.name.trim()) ? [{ id: uid(), partId: inv?.id || null, name: inv ? inv.name : pl.name.trim(), qty: Number(pl.qty) || 1, price: Number(pl.price) || inv?.sell || 0 }] : []
    const x = { id: uid(), title: f.title.trim(), reason: f.reason.trim(), labour: Number(f.labour) || 0, parts: [...f.parts, ...pending], status: 'Pending', createdAt: new Date().toISOString(), createdBy: user.name }
    if (extraTotal(x) <= 0) return toast('Add a part or labour amount', 'error')
    const r = save(false, { extraWork: [...list, x] }, { wa: { kind: 'extra', ref: x.id }, quiet: true })
    if (r) { setF(blank); setPl({ partId: '', name: '', qty: 1, price: '' }); setOpen(false); toast('Extra work alert added — send approval to customer') }
  }
  const approve = (x) => {
    const parts = [...d.parts.filter((p) => p.extraId !== x.id), ...x.parts.map((p) => ({ ...p, id: uid(), extraId: x.id }))]
    const faults = [...d.faults.filter((fl) => fl.extraId !== x.id), ...(Number(x.labour) ? [{ name: `Extra: ${x.title}`, labour: Number(x.labour), extraId: x.id }] : [])]
    save(false, { parts, faults, extraWork: list.map((y) => y.id === x.id ? { ...y, status: 'Approved', respondedAt: new Date().toISOString() } : y) }, { wa: false })
  }
  const reject = (x) => save(false, { parts: d.parts.filter((p) => p.extraId !== x.id), faults: d.faults.filter((fl) => fl.extraId !== x.id), extraWork: list.map((y) => y.id === x.id ? { ...y, status: 'Rejected', respondedAt: new Date().toISOString() } : y) }, { wa: false })
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Extra Work Alerts" sub="Found more work during repair? Ask the customer before doing it" icon={AlertTriangle}
        right={<Button size="sm" variant={open ? 'ghost' : 'soft'} icon={open ? X : Plus} onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'Add Extra Work'}</Button>} />
      <div className="space-y-3 px-5 pb-5">
        {open && (
          <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/40 p-3 animate-fadeIn dark:border-rose-500/30 dark:bg-rose-500/5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Extra work"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Clutch plate worn out" /></Field>
              <Field label="Reason / what mechanic found"><Input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} placeholder="e.g. Clutch slipping in 3rd gear" /></Field>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">Parts needed</p>
              <div className="flex flex-wrap gap-2">
                <Select className="min-w-[180px] flex-1" value={pl.partId} onChange={(e) => { const inv = state.parts.find((p) => p.id === e.target.value); setPl({ ...pl, partId: e.target.value, price: inv ? inv.sell : pl.price }) }}
                  options={[{ value: '', label: 'Outside part (type name) / pick inventory…' }, ...state.parts.map((p) => ({ value: p.id, label: `${p.name} · ${inr(p.sell)} · ${p.stock} left` }))]} />
                {!pl.partId && <Input className="min-w-[140px] flex-1" value={pl.name} onChange={(e) => setPl({ ...pl, name: e.target.value })} placeholder="Part name" />}
                <Input className="w-16 num" type="number" min="1" value={pl.qty} onChange={(e) => setPl({ ...pl, qty: e.target.value })} aria-label="Qty" />
                <MoneyInput className="w-28" value={pl.price} onChange={(v) => setPl({ ...pl, price: v })} placeholder="Price" />
                <Button icon={Plus} onClick={addLine} title="Add another part">Add part</Button>
              </div>
              {f.parts.map((p) => <p key={p.id} className="mt-1.5 flex justify-between text-xs"><span>• {p.name} × {p.qty}</span><span className="flex items-center gap-2 num">{inr(p.qty * p.price)}<button onClick={() => setF({ ...f, parts: f.parts.filter((y) => y.id !== p.id) })} className="text-slate-400 hover:text-rose-600"><X className="h-3.5 w-3.5" /></button></span></p>)}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <Field label="Labour (₹)"><MoneyInput className="w-36" value={f.labour} onChange={(v) => setF({ ...f, labour: v })} /></Field>
              <p className="pb-2 text-sm">Extra total <b className="num">{inr(extraTotal({ ...f, parts: [...f.parts, ...(pl.name || pl.partId ? [{ qty: Number(pl.qty) || 1, price: Number(pl.price) || 0 }] : [])] }))}</b></p>
              <Button variant="danger" icon={Send} className="ml-auto" onClick={submit}>Add Alert & Ask Approval</Button>
            </div>
          </div>
        )}
        {!list.length && !open && <p className="text-xs text-slate-400">No extra work. If the mechanic finds more problems, add an alert here — it shows on the job card and a WhatsApp approval request goes to the customer.</p>}
        {list.map((x) => (
          <div key={x.id} className={cn('rounded-xl border p-3', x.status === 'Pending' ? 'border-rose-300 bg-rose-50/50 dark:border-rose-500/40 dark:bg-rose-500/5' : 'border-slate-200 dark:border-slate-800')}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold">{x.title}</p>
                {x.reason && <p className="text-xs text-slate-500">{x.reason}</p>}
                <p className="mt-1 text-[11px] text-slate-500">{x.parts.map((p) => `${p.name} ×${p.qty}`).join(', ')}{x.parts.length && Number(x.labour) ? ' + ' : ''}{Number(x.labour) ? `labour ${inr(x.labour)}` : ''} · by {x.createdBy}</p>
              </div>
              <div className="text-right">
                <p className="font-extrabold num">{inr(extraTotal(x))}</p>
                <Badge tone={{ Pending: 'rose', Approved: 'emerald', Rejected: 'slate' }[x.status]} dot>{x.status === 'Pending' ? 'Waiting approval' : x.status}</Badge>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {x.status === 'Pending' && <Button size="sm" variant="wa" icon={MessageCircle} onClick={() => nav.whatsapp(d.id, 'extra', x.id)}>Send Approval</Button>}
              {x.status !== 'Approved' && <Button size="sm" variant="success" icon={ThumbsUp} onClick={() => approve(x)}>Customer Approved</Button>}
              {x.status !== 'Rejected' && <Button size="sm" icon={ThumbsDown} className="text-rose-600" onClick={() => reject(x)}>{x.status === 'Approved' ? 'Undo / Reject' : 'Rejected'}</Button>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

function PartsCard({ d, up }) {
  const { state } = useStore()
  const [q, setQ] = useState('')
  const [openPick, setOpenPick] = useState(false)
  const [cp, setCp] = useState({ name: '', qty: 1, price: '' })
  const brand = { 'Maruti Suzuki': 'Maruti', Hyundai: 'Hyundai', Tata: 'Tata', Mahindra: 'Mahindra' }[d.make]
  const results = state.parts.filter((p) => !q.trim() || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (b.models.includes(brand) ? 1 : 0) - (a.models.includes(brand) ? 1 : 0)).slice(0, 8)
  const addPart = (p) => {
    const ex = d.parts.find((x) => x.partId === p.id)
    up({ parts: ex ? d.parts.map((x) => x.partId === p.id ? { ...x, qty: x.qty + 1 } : x) : [...d.parts, { id: uid(), partId: p.id, name: p.name, qty: 1, price: p.sell }] })
    setQ(''); setOpenPick(false)
  }
  const addCustom = () => {
    if (!cp.name.trim()) return
    up({ parts: [...d.parts, { id: uid(), partId: null, name: cp.name.trim(), qty: Number(cp.qty) || 1, price: Number(cp.price) || 0, custom: true }] })
    setCp({ name: '', qty: 1, price: '' })
  }
  const setLine = (id, patch) => up({ parts: d.parts.map((x) => x.id === id ? { ...x, ...patch } : x) })
  return (
    <>
      <Card>
        <CardHeader title="Spare Parts (separate)" sub={brand ? `Parts compatible with ${brand} shown first` : 'Search inventory or add outside parts'} icon={Package} right={<span className="text-sm font-extrabold num">{inr(calc(d).partsTotal)}</span>} />
        <div className="px-5 pb-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9" value={q} onChange={(e) => { setQ(e.target.value); setOpenPick(true) }} onFocus={() => setOpenPick(true)} onBlur={() => setTimeout(() => setOpenPick(false), 150)} placeholder="Search inventory spare parts…" />
            {openPick && (
              <div className="absolute left-0 right-0 top-11 z-20 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl animate-zoomIn dark:border-slate-700 dark:bg-slate-900">
                {results.length ? results.map((p) => (
                  <button key={p.id} onMouseDown={(e) => e.preventDefault()} onClick={() => addPart(p)} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-[11px] text-slate-500">{p.sku} · {p.category} · {p.models.join(', ')}</span></span>
                    <span className="text-right"><span className="block text-sm font-bold num">{inr(p.sell)}</span><Badge tone={p.stock <= 0 ? 'rose' : p.stock <= p.min ? 'amber' : 'emerald'}>{p.stock} left</Badge></span>
                  </button>
                )) : <p className="p-3 text-center text-xs text-slate-500">No matching part — add it as an outside part below.</p>}
              </div>
            )}
          </div>
          {d.parts.length > 0 && (
            <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {d.parts.map((p) => {
                const inv = p.partId && state.parts.find((x) => x.id === p.partId)
                return (
                  <div key={p.id} className="flex flex-wrap items-center gap-2 p-2.5 sm:flex-nowrap">
                    <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="text-[11px] text-slate-500">{p.partId ? <>Inventory · {inv ? `${inv.stock} in stock` : 'removed from inventory'}</> : <Badge tone="amber">Outside part</Badge>}</p>
                    </div>
                    <Stepper value={p.qty} min={1} onChange={(v) => setLine(p.id, { qty: Math.max(1, v) })} />
                    <MoneyInput className="w-28" value={p.price} onChange={(v) => setLine(p.id, { price: v })} />
                    <span className="w-20 text-right text-sm font-bold num">{inr(p.qty * p.price)}</span>
                    <button className="p-1 text-slate-400 hover:text-rose-600" onClick={() => up({ parts: d.parts.filter((x) => x.id !== p.id) })} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-700">
            <p className="mb-2 text-xs font-bold text-slate-500">+ Add Custom / Outside Part</p>
            <div className="flex flex-wrap gap-2">
              <Input className="min-w-[160px] flex-1" value={cp.name} onChange={(e) => setCp({ ...cp, name: e.target.value })} placeholder="Part name (e.g. Creta front grille)" />
              <Input className="w-20 num" type="number" min="1" value={cp.qty} onChange={(e) => setCp({ ...cp, qty: e.target.value })} aria-label="Quantity" />
              <MoneyInput className="w-28" value={cp.price} onChange={(v) => setCp({ ...cp, price: v })} placeholder="Price" />
              <Button variant="soft" icon={Plus} onClick={addCustom}>Add</Button>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
            <Toggle checked={d.autoDeduct} onChange={(v) => up({ autoDeduct: v })} label="Auto-deduct used inventory parts from Stock on Save" sub="Editing quantities later adjusts stock by the difference" />
          </div>
        </div>
      </Card>
    </>
  )
}

// ---------------- Summary ----------------
function Summary({ d, up, c, onSave, onFinalize }) {
  const pays = d.payments || []
  const single = pays.length <= 1
  const adv = pays[0]
  const setAdv = (amount, mode) => {
    const a = Number(amount) || 0
    if (!a) return up({ payments: [] })
    up({ payments: [{ ...(adv || { id: uid(), date: d.entryDate, remark: 'Advance' }), amount: a, mode: mode || adv?.mode || d.advMode || 'Cash' }] })
  }
  const nav = useNav()
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/30">
        <p className="text-sm font-extrabold">Bill Summary</p>
        <p className="text-xs text-slate-500">{d.quote ? `Quotation ${inr(d.quote.totals?.grand)} · ${d.quote.status}` : 'Updates live as you add parts & labour'}</p>
      </div>
      <div className="space-y-2.5 px-5 py-4 text-sm">
        <Row l={`Spare Parts (${d.parts.length})`} v={inr(c.partsTotal)} />
        <Row l={`Labour (${d.faults.length})`} v={inr(c.labourTotal)} />
        {(d.extraWork || []).some((x) => x.status === 'Approved') && <Row l="incl. approved extra work" v={inr((d.extraWork || []).filter((x) => x.status === 'Approved').reduce((t, x) => t + extraTotal(x), 0))} cls="text-amber-600" />}
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600 dark:text-slate-300">Discount</span>
          <div className="flex items-center gap-1.5">
            <Segmented size="sm" value={d.discountType} onChange={(v) => up({ discountType: v })} options={['₹', '%']} />
            <Input type="number" min="0" className="h-8 w-20 text-right num" value={d.discount || ''} placeholder="0" onChange={(e) => up({ discount: e.target.value })} />
          </div>
        </div>
        {c.discount > 0 && <Row l="Discount applied" v={`− ${inr(c.discount)}`} cls="text-emerald-600" />}
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600 dark:text-slate-300">GST</span>
          <Segmented size="sm" value={d.gst ? '18' : '0'} onChange={(v) => up({ gst: v === '18' })} options={[{ value: '0', label: 'No GST' }, { value: '18', label: '18% GST' }]} />
        </div>
        {d.gst && <Row l="GST @ 18%" v={inr(c.gst)} />}
        <div className="flex items-end justify-between border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
          <span className="font-bold">Grand Total</span><span className="text-2xl font-extrabold tracking-tight num">{inr(c.grand)}</span>
        </div>
      </div>
      <div className="space-y-3 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
        {single ? (
          <>
            <Field label="Advance / Paid Amount (₹)"><MoneyInput value={adv?.amount || ''} placeholder="0" onChange={(v) => setAdv(v)} /></Field>
            <Field label="Payment Mode"><Segmented size="sm" className="w-full" value={adv?.mode || d.advMode || 'Cash'} onChange={(m) => adv ? setAdv(adv.amount, m) : up({ advMode: m })} options={PAY_MODES} /></Field>
          </>
        ) : (
          <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/40">
            <p className="mb-1.5 font-bold">Payments received ({pays.length})</p>
            {pays.map((p) => <p key={p.id} className="flex justify-between num"><span className="text-slate-500">{fmtDate(p.date)} · {p.mode}</span><b>{inr(p.amount)}</b></p>)}
          </div>
        )}
        <div className={cn('flex items-center justify-between rounded-xl p-3', c.grand <= 0 ? 'bg-slate-50 dark:bg-slate-800/40' : c.balance > 0 ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-emerald-50 dark:bg-emerald-500/10')}>
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Pending Balance / Udhari</p>
            <p className={cn('text-xl font-extrabold num', c.grand <= 0 ? 'text-slate-400' : c.balance > 0 ? 'text-rose-600' : 'text-emerald-600')}>{inr(c.balance)}</p>
          </div>
          <Badge tone={c.grand <= 0 ? 'slate' : payTone(c.payStatus)} dot>{c.grand <= 0 ? 'No bill yet' : c.payStatus}</Badge>
        </div>
        {d.id && c.balance > 0 && !single && <Button className="w-full justify-center" onClick={() => nav.pay(d.id)}>Receive Payment</Button>}
      </div>
      <div className="space-y-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
        <div className="hidden gap-2 lg:flex">
          <Button className="flex-1 justify-center" onClick={() => onSave(false)} icon={Save}>Save</Button>
          <Button variant="primary" className="flex-1 justify-center" onClick={() => onSave(true)}>Save & Close</Button>
        </div>
        <Button variant="brand" size="lg" className="w-full justify-center" icon={Send} onClick={onFinalize}>{d.finalized ? 'Re-submit Final Bill' : 'Final Submit & Send Bill'}</Button>
        <p className="text-center text-[11px] text-slate-400">{d.finalized ? `Submitted ${fmtDate(d.finalizedAt)} by ${d.finalizedBy}` : 'Locks the final bill and opens WhatsApp for the owner'}</p>
      </div>
    </Card>
  )
}
const Row = ({ l, v, cls }) => <div className="flex justify-between gap-2"><span className="text-slate-600 dark:text-slate-300">{l}</span><span className={cn('font-semibold num', cls)}>{v}</span></div>

function StartTeam({ d, up }) {
  const { state } = useStore()
  const nav = useNav()
  return (
    <Card className="overflow-hidden">
      <CardHeader title="Start: Assign Mechanic" sub="Who will work on this car" icon={UserCheck}
        right={d.techIds.length ? <Badge tone="emerald" dot>{d.techIds.length} assigned</Badge> : <Badge tone="rose" dot>Required</Badge>} />
      <div className="space-y-4 px-5 pb-5">
        <div className="grid gap-2 sm:grid-cols-2">
          {state.techs.map((t, i) => {
            const on = d.techIds.includes(t.id)
            return (
              <button key={t.id} type="button" onClick={() => up({ techIds: on ? d.techIds.filter((x) => x !== t.id) : [...d.techIds, t.id] })}
                className={cn('flex items-center gap-3 rounded-xl border p-2.5 text-left transition', on ? 'border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/10 dark:bg-indigo-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700')}>
                <Avatar name={t.name} className="h-9 w-9 text-xs" tone={i} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{t.name}</span><span className="block text-xs text-slate-500">{t.spec} · {t.status}</span></span>
                <span className={cn('grid h-5 w-5 place-items-center rounded-md border', on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600')}>{on && <Check className="h-3.5 w-3.5" />}</span>
              </button>
            )
          })}
          {!state.techs.length && <Button variant="soft" icon={Plus} onClick={() => nav.tech()}>Add a technician first</Button>}
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
          <Avatar name={d.createdByName} className="h-9 w-9 text-xs" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-slate-500">Inspection done by & Job card made by</p>
            <p className="truncate text-sm font-bold">{d.createdByName || '—'}</p>
          </div>
          <Badge tone="slate"><Lock className="h-3 w-3" />Same person · logged-in</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Supervisor"><Input value={d.supervisor} onChange={(e) => up({ supervisor: e.target.value })} /></Field>
          <Field label="Entry Date"><Input type="date" value={d.entryDate} onChange={(e) => up({ entryDate: e.target.value })} /></Field>
          <Field label="Expected Delivery"><Input type="date" value={d.deliveryDate} onChange={(e) => up({ deliveryDate: e.target.value })} /></Field>
        </div>
      </div>
    </Card>
  )
}

// ---------------- Photos ----------------
function PhotoPick({ onFiles, capture, multiple, title, children }) {
  const ref = useRef(null)
  return (
    <>
      <button type="button" title={title} aria-label={title} onClick={() => ref.current?.click()}>{children}</button>
      <input ref={ref} type="file" accept="image/*" className="hidden" {...(capture ? { capture: 'environment' } : {})} multiple={!!multiple}
        onChange={(e) => { onFiles(e.target.files); e.target.value = '' }} />
    </>
  )
}

function Thumb({ ph, pinNo, onOpen, onRemove, onNote }) {
  const src = usePhoto(ph.id)
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <button type="button" onClick={onOpen} className="relative block aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800">
        {src ? <img src={src} alt={ph.note || 'Damage photo'} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-[11px] text-slate-400">Photo not on this device</span>}
        {pinNo && <span className="absolute left-1.5 top-1.5 rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">Pin {pinNo}</span>}
      </button>
      <div className="flex items-center gap-1 p-1.5">
        <input value={ph.note} onChange={(e) => onNote(e.target.value)} placeholder="Note" className="h-8 min-w-0 flex-1 rounded-md bg-slate-50 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800" />
        <button type="button" onClick={onRemove} className="p-1 text-slate-400 hover:text-rose-600" aria-label="Delete photo"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  )
}

function PhotosCard({ d, up, addPhotos }) {
  const [view, setView] = useState(null)
  const photos = d.photos || []
  const pinNo = (pinId) => { const i = d.damages.findIndex((x) => x.id === pinId); return i >= 0 ? i + 1 : null }
  const src = usePhoto(view?.id)
  return (
    <Card>
      <CardHeader title="Damage Photos (proof)" sub="Photos are date-time stamped so the customer can't dispute damage later" icon={Camera}
        right={<Badge tone={photos.length ? 'indigo' : 'slate'}>{photos.length} photo{photos.length === 1 ? '' : 's'}</Badge>} />
      <div className="px-5 pb-5">
        <div className="flex flex-wrap gap-2">
          <PhotoPick onFiles={addPhotos} capture multiple title="Take photo with camera">
            <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-indigo-600 bg-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"><Camera className="h-4 w-4" />Take Photo</span>
          </PhotoPick>
          <PhotoPick onFiles={addPhotos} multiple title="Upload photos from gallery">
            <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"><ImagePlus className="h-4 w-4" />Upload from Gallery</span>
          </PhotoPick>
        </div>
        <p className="mt-2 text-[11px] text-slate-400">Tip: take all 4 sides of the car + any dent close-up. The camera icon on a damage pin links the photo to that pin.</p>
        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((ph) => (
              <Thumb key={ph.id} ph={ph} pinNo={pinNo(ph.pinId)} onOpen={() => setView(ph)}
                onNote={(note) => up((s) => ({ photos: s.photos.map((x) => x.id === ph.id ? { ...x, note } : x) }))}
                onRemove={() => { delPhoto(ph.id); up((s) => ({ photos: s.photos.filter((x) => x.id !== ph.id) })) }} />
            ))}
          </div>
        )}
      </div>
      {view && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/85 p-4 animate-fadeIn" onClick={() => setView(null)}>
          {src && <img src={src} alt={view.note || 'Damage photo'} className="max-h-full max-w-full rounded-lg shadow-2xl" />}
          <button className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white" aria-label="Close"><X className="h-5 w-5" /></button>
          <p className="absolute bottom-4 left-4 right-4 text-center text-sm text-white/90">{view.note || ''} · {new Date(view.at).toLocaleString('en-IN')} · {view.by}</p>
        </div>
      )}
    </Card>
  )
}
