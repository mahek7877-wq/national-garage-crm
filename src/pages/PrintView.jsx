import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X, MessageCircle, ClipboardCheck, FileText, Wrench, FileDown, Loader2, Check } from 'lucide-react'
import { useStore } from '../store'
import { Button, Segmented, useUI } from '../ui'
import { CarDiagram, DamageLegend, FuelGauge } from '../visuals'
import { calc, inr, km, fmtDate, fuelLabel, ACCESSORIES, PREMIUM_CHECKS, JOB_STATUS_LABEL, whatsappSummary, copyText, carName } from '../data'
import { usePhoto, getPhotos } from '../photos'
import { elementToPdf, saveFile } from '../files'

export default function PrintView({ jobId, kind: initialKind, onClose }) {
  const { state } = useStore()
  const { toast } = useUI()
  const [kind, setKind] = useState(initialKind || 'jobcard')
  const job = state.jobs.find((j) => j.id === jobId)
  // print sheets are always light: temporarily drop dark mode while open
  useEffect(() => {
    const el = document.documentElement, was = el.classList.contains('dark')
    el.classList.remove('dark')
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { if (was) el.classList.add('dark'); window.removeEventListener('keydown', k) }
  }, [onClose])
  if (!job) return null
  const sheet = kind === 'jobcard' ? <JobSheet job={job} techs={state.techs} /> : <BillDoc job={job} techs={state.techs} mode={kind === 'quote' ? 'quote' : 'bill'} />
  const doPrint = () => { try { window.print() } catch (e) { toast('Printing is blocked in this preview', 'error') } }
  return (
    <>
      <div className="fixed inset-0 z-[70] flex flex-col bg-slate-200/95 backdrop-blur-sm animate-fadeIn no-print">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 bg-white px-3 py-2.5 sm:px-5">
          <Segmented value={kind} onChange={setKind} options={[{ value: 'jobcard', label: 'Job Card' }, { value: 'quote', label: 'Quotation' }, { value: 'invoice', label: 'Final Bill' }]} />
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" icon={MessageCircle} className="text-emerald-700" onClick={async () => toast((await copyText(whatsappSummary(job, state.techs))) ? 'WhatsApp summary copied' : 'Copy failed', 'info')}>Copy WhatsApp Summary</Button>
            <PdfButton job={job} kind={kind} label="Download PDF" />
            <Button size="sm" variant="primary" icon={Printer} onClick={doPrint}>Print</Button>
            <Button size="icon" variant="ghost" icon={X} onClick={onClose} aria-label="Close" />
          </div>
        </div>
        <div className="flex-1 overflow-auto p-3 sm:p-8">
          <div className="mx-auto w-full max-w-[820px] rounded-md bg-white p-5 text-slate-900 shadow-xl sm:p-10">{sheet}</div>
          <p className="mx-auto mt-3 max-w-[820px] text-center text-[11px] text-slate-500">A4 print-optimised. Download PDF works everywhere; if the Print dialog doesn't open inside this preview, use Download PDF and print the file.</p>
        </div>
      </div>
      {createPortal(<div className="bg-white text-slate-900">{sheet}</div>, document.getElementById('print-root'))}
    </>
  )
}

function Brand({ title, job }) {
  const prem = job.segment === 'Premium'
  return (
    <>
    {prem && <div className="mb-3 flex items-center justify-between rounded-md px-3 py-1.5 text-[11px] font-extrabold tracking-wide premium-chip"><span>★ PREMIUM CAR CARE</span><span>{carName(job)}</span></div>}
    <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-600 text-white"><Wrench className="h-6 w-6" strokeWidth={2.4} /></span>
        <div>
          <p className="text-2xl font-extrabold tracking-tight leading-none">National Garage</p>
          <p className="mt-1 text-xs text-slate-500">Multi-brand 4-Wheeler Service · Denting & Painting · Insurance Claims</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm font-extrabold text-indigo-700">{title}</p>
        <p className="text-xs text-slate-600">No: <b>{job.jobNo}</b></p>
        <p className="text-xs text-slate-600">Date: <b>{fmtDate(job.entryDate)}</b></p>
      </div>
    </div>
    </>
  )
}
const Box = ({ title, children, className = '' }) => (
  <div className={`rounded-lg border border-slate-300 p-3 break-inside-avoid ${className}`}>
    <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{title}</p>
    {children}
  </div>
)
const KV = ({ k, v }) => <p className="flex justify-between gap-3 text-xs leading-5"><span className="text-slate-500">{k}</span><b className="text-right num">{v || '—'}</b></p>

function JobSheet({ job, techs, srcMap }) {
  const tn = (job.techIds || []).map((id) => techs.find((t) => t.id === id)?.name).filter(Boolean).join(', ')
  const ins = job.insurance || {}
  return (
    <div className="text-[13px]">
      <Brand title={job.segment === 'Premium' ? 'PREMIUM JOB CARD & INSPECTION' : 'JOB CARD & INSPECTION SHEET'} job={job} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Box title="Vehicle & Owner">
          <div className="mb-1.5 inline-flex h-8 items-center rounded border-2 border-slate-900 bg-amber-50 px-2 text-base font-extrabold leading-none tracking-wide">{job.carNo}</div>
          <KV k="Car" v={carName(job)} /><KV k="Fuel" v={job.fuel} /><KV k="Owner" v={job.owner} /><KV k="Mobile" v={job.mobile} /><KV k="Address" v={job.address} />
        </Box>
        <Box title="Odometer & Service">
          <KV k="Previous KM" v={job.prevKm ? km(job.prevKm) : '—'} /><KV k="Current KM" v={km(job.curKm)} /><KV k="Next Service Due" v={km(job.nextKm)} />
          <div className="my-1.5 border-t border-dashed border-slate-200" />
          <KV k="Mechanic(s) assigned" v={tn} /><KV k="Inspected & job card by" v={job.createdByName} /><KV k="Supervisor" v={job.supervisor} /><KV k="Expected Delivery" v={fmtDate(job.deliveryDate)} /><KV k="Status" v={JOB_STATUS_LABEL[job.status] || job.status} />
        </Box>
      </div>
      {ins.enabled && (
        <Box title="Insurance Claim" className="mt-3">
          <div className="grid grid-cols-3 gap-x-5"><KV k="Company" v={ins.company} /><KV k="Policy No" v={ins.policy} /><KV k="Claim No" v={ins.claim} /><KV k="Surveyor" v={ins.surveyor} /><KV k="Surveyor Mobile" v={ins.surveyorMobile} /><KV k="Claim Status" v={ins.status} /></div>
        </Box>
      )}
      <div className="mt-3 grid grid-cols-[190px_1fr] gap-3">
        <Box title="Damage Marking">
          <CarDiagram damages={job.damages} className="max-h-[330px]" />
        </Box>
        <div className="space-y-3">
          <Box title="Damage Legend"><DamageLegend damages={job.damages} /></Box>
          <div className="grid grid-cols-2 gap-3">
            <Box title={`Fuel Level · ${fuelLabel(job.fuelLevel)}`}><FuelGauge value={job.fuelLevel} readOnly compact /></Box>
            <Box title="Accessories Received">
              {ACCESSORIES.map((a) => <p key={a} className="flex items-center gap-1.5 text-[11px] leading-5"><span className={`grid h-3.5 w-3.5 place-items-center rounded-sm border ${job.accessories?.[a] ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-400'}`}>{job.accessories?.[a] && <Check className="h-2.5 w-2.5" strokeWidth={4} />}</span>{a}</p>)}
            </Box>
          </div>
        </div>
      </div>
      {job.segment === 'Premium' && (
        <Box title="Premium Car Inspection" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6">{PREMIUM_CHECKS.map((a) => <p key={a} className="flex items-center gap-1.5 text-[11px] leading-5"><span className={`grid h-3.5 w-3.5 place-items-center rounded-sm border ${job.premiumChecks?.[a] ? 'border-amber-600 bg-amber-500 text-white' : 'border-slate-400'}`}>{job.premiumChecks?.[a] && <Check className="h-2.5 w-2.5" strokeWidth={4} />}</span>{a}</p>)}</div>
        </Box>
      )}
      <Box title="Customer Complaints / Faults" className="mt-3">
        <ol className="grid grid-cols-2 gap-x-6 text-xs">{job.faults.map((f, i) => <li key={f.name} className="leading-6">{i + 1}. {f.name}</li>)}</ol>
        {!job.faults.length && <p className="text-xs text-slate-400">—</p>}
      </Box>
      {(job.photos || []).length > 0 && (
        <Box title={`Intake Damage Photos (${job.photos.length}) — date & time stamped`} className="mt-3">
          <div className="grid grid-cols-3 gap-2">{job.photos.map((ph, i) => <PhotoItem key={ph.id} ph={ph} i={i} srcMap={srcMap} job={job} />)}</div>
        </Box>
      )}
      <p className="mt-3 text-[10px] leading-4 text-slate-500">I authorise National Garage to carry out the above work and road-test the vehicle. Valuables left in the vehicle are at owner's risk. Estimate may change after inspection; additional work will be done only after approval.</p>
      <div className="mt-10 grid grid-cols-2 gap-10 text-xs">
        <div className="border-t border-slate-400 pt-1.5 text-center text-slate-600">Customer Signature</div>
        <div className="border-t border-slate-400 pt-1.5 text-center text-slate-600">Inspected by: {job.createdByName || 'Service Advisor'}</div>
      </div>
    </div>
  )
}

function ItemTables({ parts, faults }) {
  const labour = faults.filter((f) => Number(f.labour) > 0)
  const th = 'px-2.5 py-2'
  const pt = parts.reduce((t, p) => t + p.qty * p.price, 0), lt = labour.reduce((t, f) => t + Number(f.labour), 0)
  return (
    <>
      <p className="mt-4 mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">A · Spare Parts</p>
      <table className="w-full border-collapse text-xs">
        <thead><tr className="bg-slate-900 text-left text-white"><th className={th + ' w-8'}>#</th><th className={th}>Part</th><th className={th}>Source</th><th className={th + ' text-right'}>Qty</th><th className={th + ' text-right'}>Rate</th><th className={th + ' text-right'}>Amount</th></tr></thead>
        <tbody>
          {parts.map((p, i) => (
            <tr key={p.id || i} className="border-b border-slate-200 odd:bg-slate-50">
              <td className={th + ' text-slate-500'}>{i + 1}</td><td className={th + ' font-medium'}>{p.name}{p.extraId ? <span className="ml-1 text-[10px] font-bold text-amber-700">(extra, approved)</span> : null}</td><td className={th + ' text-slate-500'}>{p.partId ? 'Stock' : 'Outside'}</td>
              <td className={th + ' text-right num'}>{p.qty}</td><td className={th + ' text-right num'}>{inr(p.price)}</td><td className={th + ' text-right font-semibold num'}>{inr(p.qty * p.price)}</td>
            </tr>
          ))}
          {!parts.length && <tr><td colSpan={6} className="px-2.5 py-3 text-center text-slate-400">No spare parts</td></tr>}
          <tr className="bg-slate-100 font-bold"><td colSpan={5} className={th + ' text-right'}>Spare Parts Total</td><td className={th + ' text-right num'}>{inr(pt)}</td></tr>
        </tbody>
      </table>
      <p className="mt-4 mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">B · Labour / Work</p>
      <table className="w-full border-collapse text-xs">
        <thead><tr className="bg-slate-700 text-left text-white"><th className={th + ' w-8'}>#</th><th className={th}>Work done</th><th className={th + ' text-right'}>Amount</th></tr></thead>
        <tbody>
          {labour.map((f, i) => (
            <tr key={f.name + i} className="border-b border-slate-200 odd:bg-slate-50"><td className={th + ' text-slate-500'}>{i + 1}</td><td className={th + ' font-medium'}>{f.name}</td><td className={th + ' text-right font-semibold num'}>{inr(f.labour)}</td></tr>
          ))}
          {!labour.length && <tr><td colSpan={3} className="px-2.5 py-3 text-center text-slate-400">No labour charges</td></tr>}
          <tr className="bg-slate-100 font-bold"><td colSpan={2} className={th + ' text-right'}>Labour Total</td><td className={th + ' text-right num'}>{inr(lt)}</td></tr>
        </tbody>
      </table>
    </>
  )
}

function BillDoc({ job, techs = [], mode }) {
  const isQuote = mode === 'quote'
  const q = job.quote
  const src = isQuote && q ? q : job
  const c = isQuote && q ? (q.totals || calc(q)) : calc(job)
  const payc = calc(job)
  const ins = job.insurance || {}
  const extras = (job.extraWork || []).filter((x) => x.status === 'Approved')
  return (
    <div className="text-[13px]">
      <Brand title={isQuote ? 'QUOTATION / ESTIMATE' : job.gst ? 'TAX INVOICE · FINAL BILL' : 'FINAL BILL & RECEIPT'} job={job} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Box title={isQuote ? 'Quotation For' : 'Bill To'}>
          <p className="text-sm font-extrabold">{job.owner}</p><p className="text-xs text-slate-600">{job.mobile}</p><p className="text-xs text-slate-600">{job.address}</p>
        </Box>
        <Box title="Vehicle">
          <KV k="Registration" v={job.carNo} /><KV k="Car" v={carName(job)} /><KV k="Odometer" v={km(job.curKm)} />{!isQuote && <KV k="Next Service" v={km(job.nextKm)} />}
          {ins.enabled && <KV k="Insurance" v={`${ins.company} · ${ins.claim}`} />}
        </Box>
      </div>
      <ItemTables parts={src.parts || []} faults={src.faults || []} />
      <div className="mt-4 grid grid-cols-[1fr_260px] gap-6">
        <div className="space-y-2 text-xs">
          {isQuote ? (
            <>
              <Box title="Approval">
                <p className="leading-5">{!q ? 'Draft — not yet sent to customer.' : q.status === 'Approved' ? `Approved by customer on ${fmtDate(q.respondedAt?.slice(0, 10))} (${q.via}).` : q.status === 'Rejected' ? `Declined by customer on ${fmtDate(q.respondedAt?.slice(0, 10))}.` : `Sent on ${fmtDate(q.sentAt?.slice(0, 10))} — awaiting approval.`}</p>
              </Box>
              <p className="text-slate-500">This is an estimate. Final bill may vary after dismantling; extra work is done only after your approval. Valid for 7 days.</p>
            </>
          ) : (
            <>
              {q && <Box title="Against Quotation"><KV k={`Quotation (${q.status})`} v={inr(q.totals?.grand)} /><KV k="Final bill" v={inr(c.grand)} />{extras.length > 0 && <p className="mt-1 text-[11px] text-amber-700">Includes approved extra work: {extras.map((x) => x.title).join(', ')}</p>}</Box>}
              {(job.payments || []).length > 0 && (
                <Box title="Payment Receipts">
                  {job.payments.map((p) => <p key={p.id} className="flex justify-between leading-5 num"><span className="text-slate-600">{fmtDate(p.date)} · {p.mode}{p.remark ? ` · ${p.remark}` : ''}</span><b>{inr(p.amount)}</b></p>)}
                </Box>
              )}
            </>
          )}
        </div>
        <div className="space-y-1 text-xs">
          <KV k="A · Spare Parts" v={inr(c.partsTotal)} /><KV k="B · Labour" v={inr(c.labourTotal)} />
          {c.discount > 0 && <KV k="Discount" v={`− ${inr(c.discount)}`} />}
          {src.gst && <KV k="GST @ 18%" v={inr(c.gst)} />}
          <div className="flex justify-between border-y-2 border-slate-900 py-1.5 text-sm"><b>{isQuote ? 'Estimated Total' : 'Grand Total'}</b><b className="num">{inr(c.grand)}</b></div>
          {!isQuote && <>
            <KV k="Advance / Paid" v={inr(payc.paid)} />
            <div className={`flex justify-between rounded px-2 py-1.5 text-sm ${payc.balance ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}><b>Pending Balance</b><b className="num">{inr(payc.balance)}</b></div>
            <p className="pt-1 text-right text-[11px] font-bold">{payc.payStatus}</p>
          </>}
        </div>
      </div>
      <div className="mt-12 flex items-end justify-between text-xs">
        <div className="text-slate-500"><p>Thank you for choosing National Garage! Drive safe.</p>{!isQuote && job.finalized && <p className="mt-1 text-[11px]">Final bill submitted {fmtDate(job.finalizedAt)} by {job.finalizedBy}</p>}<p className="mt-1 text-[11px]">Job card by {job.createdByName || '—'} · Mechanic: {(job.techIds || []).map((id) => techs.find((t) => t.id === id)?.name).filter(Boolean).join(', ') || '—'}</p></div>
        <div className="w-48 border-t border-slate-400 pt-1.5 text-center text-slate-600">{isQuote ? 'Customer Approval' : 'For National Garage'}</div>
      </div>
    </div>
  )
}

function PhotoItem({ ph, i, srcMap, job }) {
  const live = usePhoto(srcMap ? null : ph.id)
  const src = srcMap ? srcMap[ph.id] : live
  const pin = job.damages.findIndex((x) => x.id === ph.pinId)
  return (
    <div className="break-inside-avoid overflow-hidden rounded-md border border-slate-300">
      {src ? <img src={src} alt="" className="block aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-slate-100 text-[10px] text-slate-400">Photo not on this device</div>}
      <p className="px-2 py-1 text-[10px] leading-4"><b>#{i + 1}</b>{pin >= 0 ? ` · Pin ${pin + 1}` : ''}{ph.note ? ` · ${ph.note}` : ''}<br /><span className="text-slate-500">{new Date(ph.at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} · {ph.by}</span></p>
    </div>
  )
}

const Invoice = (p) => <BillDoc {...p} mode="bill" />
export { JobSheet, Invoice, BillDoc }

export function PdfButton({ job, kind, label = 'Download PDF', size = 'sm', variant = 'secondary' }) {
  const { state } = useStore()
  const { toast } = useUI()
  const [busy, setBusy] = useState(false)
  const [srcMap, setSrcMap] = useState(null)
  const ref = useRef(null)
  const start = async () => { setSrcMap(kind === 'jobcard' ? await getPhotos((job.photos || []).map((p) => p.id)) : {}); setBusy(true) }
  useEffect(() => {
    if (!busy) return
    let alive = true
    const el = document.documentElement, wasDark = el.classList.contains('dark')
    el.classList.remove('dark')
    ;(async () => {
      try {
        await new Promise((r) => setTimeout(r, 120))
        await Promise.all(Array.from(ref.current.querySelectorAll('img')).map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r })))
        const blob = await elementToPdf(ref.current)
        if (wasDark) el.classList.add('dark')
        const name = `${job.jobNo} ${job.carNo} ${kind === 'invoice' ? 'Final Bill' : kind === 'quote' ? 'Quotation' : 'Job Card'}.pdf`.replace(/[^A-Za-z0-9 ._-]/g, '')
        const r = await saveFile(name, blob)
        toast(r === 'saved' ? 'PDF ready' : r === 'declined' ? 'Download cancelled' : 'Could not save PDF here', r === 'saved' ? 'success' : 'info')
      } catch (e) { toast('PDF failed: ' + (e?.message || 'error'), 'error') }
      finally { if (wasDark) el.classList.add('dark'); if (alive) setBusy(false) }
    })()
    return () => { alive = false }
  }, [busy]) // eslint-disable-line
  return (
    <>
      <Button size={size} variant={variant} icon={busy ? Loader2 : FileDown} disabled={busy} onClick={start} className={busy ? '[&>svg]:animate-spin' : ''}>{busy ? 'Making PDF…' : label}</Button>
      {busy && createPortal(
        <div style={{ position: 'fixed', left: '-10000px', top: 0, width: '794px', background: '#fff' }} aria-hidden="true">
          <div ref={ref} style={{ width: '794px', padding: '36px', background: '#fff', color: '#0f172a', fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}>
            {kind === 'jobcard' ? <JobSheet job={job} techs={state.techs} srcMap={srcMap || {}} /> : <BillDoc job={job} techs={state.techs} mode={kind === 'quote' ? 'quote' : 'bill'} />}
          </div>
        </div>, document.body)}
    </>
  )
}
