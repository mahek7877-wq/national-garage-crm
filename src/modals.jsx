import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Download, Upload, Copy, RotateCcw, Car, Wallet, Wrench, Package, Gauge, FileJson, CheckCircle2, Trash2, KeyRound } from 'lucide-react'
import { Modal, Drawer, Button, Field, Input, Select, Textarea, MoneyInput, Badge, Segmented, Toggle, useUI, payTone, statusTone, cn } from './ui'
import { useStore } from './store'
import { useAuth } from './App'
import { saveFile } from './files'
import { readStash, dropStash } from './data'
import { getPhotos, putPhoto } from './photos'
import { CloudPanel } from './cloudui'
import { PAY_MODES, EXP_MODES, EXP_CATEGORIES, PART_CATEGORIES, CAR_BRANDS, today, inr, km, fmtDate, fmtShort, calc, normCar, copyText, JOB_STATUS_LABEL, SPECS, TECH_STATUS, uid, hashPass } from './data'

// ---------- Receive Payment ----------
export function ReceivePaymentModal({ jobId, onClose }) {
  const { state, addPayment } = useStore()
  const { toast } = useUI()
  const job = state.jobs.find((j) => j.id === jobId)
  const c = job ? calc(job) : null
  const [f, setF] = useState({ amount: '', date: today(), mode: 'UPI', remark: '' })
  useEffect(() => { if (c) setF({ amount: c.balance || '', date: today(), mode: 'UPI', remark: '' }) }, [jobId]) // eslint-disable-line
  if (!job) return null
  const amt = Number(f.amount) || 0
  const submit = () => {
    if (amt <= 0) return toast('Enter a valid amount', 'error')
    if (amt > c.balance) return toast(`Amount exceeds pending balance (${inr(c.balance)})`, 'error')
    addPayment(job.id, { amount: amt, date: f.date, mode: f.mode, remark: f.remark })
    toast(amt >= c.balance ? `Udhari cleared for ${job.carNo} 🎉` : `${inr(amt)} received from ${job.owner}`)
    onClose()
  }
  return (
    <Modal open onClose={onClose} title="Receive Payment" sub={`${job.carNo} · ${job.owner} · ${job.jobNo}`}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" icon={Wallet} onClick={submit}>Save Payment</Button></>}>
      <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
        <div><p className="text-[11px] text-slate-500">Total Bill</p><p className="font-bold num">{inr(c.grand)}</p></div>
        <div><p className="text-[11px] text-slate-500">Paid</p><p className="font-bold num text-emerald-600">{inr(c.paid)}</p></div>
        <div><p className="text-[11px] text-slate-500">Pending</p><p className="font-bold num text-rose-600">{inr(c.balance)}</p></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Amount Received (₹)">
          <MoneyInput value={f.amount} onChange={(v) => setF({ ...f, amount: v })} autoFocus />
        </Field>
        <Field label="Date"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
      </div>
      <div className="mt-2 flex gap-2">
        <button className="text-xs font-semibold text-indigo-600 hover:underline" onClick={() => setF({ ...f, amount: c.balance })}>Full ({inr(c.balance)})</button>
        <span className="text-slate-300">·</span>
        <button className="text-xs font-semibold text-indigo-600 hover:underline" onClick={() => setF({ ...f, amount: Math.round(c.balance / 2) })}>Half</button>
      </div>
      <Field label="Payment Mode" className="mt-3"><Segmented value={f.mode} onChange={(v) => setF({ ...f, mode: v })} options={PAY_MODES} className="w-full" /></Field>
      <Field label="Remark" className="mt-3"><Input placeholder="e.g. Paid via GPay by son" value={f.remark} onChange={(e) => setF({ ...f, remark: e.target.value })} /></Field>
      {amt > 0 && amt <= c.balance && <p className="mt-3 text-xs text-slate-500">Balance after this payment: <b className="num text-slate-800 dark:text-slate-200">{inr(c.balance - amt)}</b></p>}
    </Modal>
  )
}

// ---------- Expense ----------
export function ExpenseModal({ expense, onClose }) {
  const { saveExpense } = useStore()
  const { toast } = useUI()
  const [f, setF] = useState(() => expense?.id ? { ...expense } : { date: today(), category: EXP_CATEGORIES[0], desc: '', amount: '', mode: 'Cash' })
  const submit = () => {
    if (!(Number(f.amount) > 0)) return toast('Enter expense amount', 'error')
    saveExpense({ ...f, amount: Number(f.amount) })
    toast(expense?.id ? 'Expense updated' : 'Expense added')
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={expense?.id ? 'Edit Expense' : 'Add Expense'} sub="Garage daily cashbook entry"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={submit}>Save Expense</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Date"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="Amount (₹)"><MoneyInput value={f.amount} onChange={(v) => setF({ ...f, amount: v })} autoFocus /></Field>
      </div>
      <Field label="Category" className="mt-3"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} options={EXP_CATEGORIES} /></Field>
      <Field label="Description / Vendor Name" className="mt-3"><Input placeholder="e.g. Brake disc skimming – Patil Lathe Works" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></Field>
      <Field label="Payment Mode" className="mt-3"><Segmented value={f.mode} onChange={(v) => setF({ ...f, mode: v })} options={EXP_MODES} /></Field>
    </Modal>
  )
}

// ---------- Part ----------
export function PartDrawer({ part, onClose }) {
  const { savePart } = useStore()
  const { toast } = useUI()
  const [f, setF] = useState(() => part?.id ? { ...part } : { name: '', sku: '', category: PART_CATEGORIES[0], models: ['Universal'], buy: '', sell: '', stock: '', min: 3, supplier: '' })
  const s = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e })
  const toggleModel = (m) => setF({ ...f, models: f.models.includes(m) ? f.models.filter((x) => x !== m) : [...f.models, m] })
  const margin = (Number(f.sell) || 0) - (Number(f.buy) || 0)
  const submit = () => {
    if (!f.name.trim()) return toast('Part name is required', 'error')
    savePart({ ...f, buy: Number(f.buy) || 0, sell: Number(f.sell) || 0, stock: Number(f.stock) || 0, min: Number(f.min) || 0, sku: f.sku || f.name.slice(0, 2).toUpperCase() + Math.floor(100 + Math.random() * 900) })
    toast(part?.id ? 'Spare part updated' : 'Spare part added to inventory')
    onClose()
  }
  return (
    <Drawer open onClose={onClose} title={part?.id ? 'Edit Spare Part' : 'Add Spare Part'} sub="4-wheeler inventory item" width="max-w-md"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={submit}>Save Part</Button></>}>
      <div className="space-y-3">
        <Field label="Part Name"><Input value={f.name} onChange={s('name')} placeholder="e.g. Front Brake Pads" autoFocus /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Part Code / SKU"><Input value={f.sku} onChange={s('sku')} placeholder="Auto if empty" /></Field>
          <Field label="Category"><Select value={f.category} onChange={s('category')} options={PART_CATEGORIES} /></Field>
        </div>
        <Field label="Compatible Models">
          <div className="flex flex-wrap gap-1.5">
            {CAR_BRANDS.map((m) => (
              <button key={m} type="button" onClick={() => toggleModel(m)}
                className={cn('rounded-full border px-3 py-1.5 text-xs font-semibold transition', f.models.includes(m) ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' : 'border-slate-200 text-slate-500 dark:border-slate-700')}>{m}</button>
            ))}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Purchase Price (₹)"><MoneyInput value={f.buy} onChange={s('buy')} /></Field>
          <Field label="Selling Price (₹)" hint={f.sell ? `Margin ${inr(margin)} per unit` : ''}><MoneyInput value={f.sell} onChange={s('sell')} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Current Stock Qty"><Input type="number" min="0" value={f.stock} onChange={s('stock')} className="num" /></Field>
          <Field label="Min Stock Alert"><Input type="number" min="0" value={f.min} onChange={s('min')} className="num" /></Field>
        </div>
        <Field label="Supplier Name"><Input value={f.supplier} onChange={s('supplier')} placeholder="e.g. Bosch Auto Parts" /></Field>
      </div>
    </Drawer>
  )
}

// ---------- Technician ----------
export function TechModal({ tech, onClose }) {
  const { state, saveTech, deleteTech, saveUser } = useStore()
  const { user } = useAuth()
  const { toast, confirm } = useUI()
  const isOwner = user.role === 'Owner / Admin'
  const [f, setF] = useState(() => ({ name: '', mobile: '', altMobile: '', address: '', spec: SPECS[0], status: 'Available', joinDate: '', payType: 'Monthly', pay: '', notes: '', ...(tech?.id ? tech : {}) }))
  const login = tech?.id ? (state.users || []).find((u) => u.techId === tech.id) : null
  const [lg, setLg] = useState({ username: login?.username || '', password: '', disabled: !!login?.disabled })
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e })
  const submit = async () => {
    if (!f.name.trim()) return toast('Name is required', 'error')
    const id = f.id || uid()
    saveTech({ ...f, id, name: f.name.trim(), pay: f.pay === '' ? '' : Number(f.pay) || 0 })
    // optional app login for this staff member
    if (isOwner && (login || lg.username.trim())) {
      const uname = lg.username.trim().toLowerCase()
      if (uname) {
        if ((state.users || []).some((u) => u.username === uname && u.id !== login?.id)) { toast('That login username is already taken — staff saved, login not changed', 'error'); return onClose() }
        if (!login && lg.password.length < 4) { toast('Staff saved. Set a password (min 4 characters) to create the login', 'error'); return }
        let u = login ? { ...login, name: f.name.trim(), username: uname, disabled: lg.disabled } : { id: uid(), name: f.name.trim(), username: uname, role: 'Mechanic', techId: id, disabled: false }
        if (lg.password) { const salt = uid(); u = { ...u, salt, passHash: await hashPass(lg.password, salt), defaultPass: false } }
        saveUser(u)
      }
    }
    toast(tech?.id ? 'Staff details updated' : 'Staff added')
    onClose()
  }
  const remove = () => confirm({ title: 'Remove this staff member?', message: `${tech.name} will be removed from Manpower. Old job cards keep their name.`, onYes: () => { deleteTech(tech.id); toast('Staff removed'); onClose() } })
  return (
    <Drawer open onClose={onClose} width="max-w-lg" title={tech?.id ? `Edit Staff — ${tech.name}` : 'Add Staff'} sub="Mechanic / technician details"
      footer={<>{tech?.id && <Button variant="ghost" icon={Trash2} className="mr-auto text-rose-600" onClick={remove}>Remove</Button>}<Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={submit}>Save changes</Button></>}>
      <div className="space-y-5">
        <section className="space-y-3">
          <p className="text-xs font-bold text-slate-500">Personal</p>
          <Field label="Full name"><Input value={f.name} onChange={set('name')} placeholder="e.g. Ramesh Sharma" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Mobile number"><Input value={f.mobile} inputMode="tel" onChange={set('mobile')} placeholder="98XXX XXXXX" /></Field>
            <Field label="Alternate / family number"><Input value={f.altMobile || ''} inputMode="tel" onChange={set('altMobile')} placeholder="Optional" /></Field>
          </div>
          <Field label="Address"><Input value={f.address || ''} onChange={set('address')} placeholder="Area, City" /></Field>
        </section>
        <section className="space-y-3">
          <p className="text-xs font-bold text-slate-500">Work</p>
          <Field label="Specialization / Role"><Select value={f.spec} onChange={set('spec')} options={SPECS} /></Field>
          <Field label="Status"><Segmented value={f.status} onChange={set('status')} options={TECH_STATUS} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Joining date"><Input type="date" value={f.joinDate || ''} onChange={set('joinDate')} /></Field>
            <Field label={`Salary (${f.payType === 'Daily' ? 'per day' : 'per month'})`}>
              <MoneyInput value={f.pay ?? ''} onChange={set('pay')} placeholder="0" />
              <Segmented size="sm" className="mt-1.5" value={f.payType || 'Monthly'} onChange={set('payType')} options={['Monthly', 'Daily']} />
            </Field>
          </div>
          <Field label="Notes"><Textarea rows={2} value={f.notes || ''} onChange={set('notes')} placeholder="e.g. Good with diesel engines, off on Tuesday" /></Field>
        </section>
        {isOwner && (
          <section className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500"><KeyRound className="h-3.5 w-3.5" />App login {login ? <Badge tone="emerald">@{login.username}</Badge> : <Badge tone="slate">No login</Badge>}</p>
            <p className="text-[11px] text-slate-500">{login ? 'Change username, reset password or block this login.' : 'Optional — let this staff member sign in on their own phone. Their job cards are recorded in their name.'}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Login username"><Input value={lg.username} autoCapitalize="none" onChange={(e) => setLg({ ...lg, username: e.target.value })} placeholder="e.g. ramesh" /></Field>
              <Field label={login ? 'New password (blank = keep)' : 'Password'}><Input type="password" autoComplete="new-password" value={lg.password} onChange={(e) => setLg({ ...lg, password: e.target.value })} /></Field>
            </div>
            {login && <Toggle checked={lg.disabled} onChange={(v) => setLg({ ...lg, disabled: v })} label="Block this login" />}
          </section>
        )}
      </div>
    </Drawer>
  )
}

// ---------- Vehicle History ----------
export function HistoryDrawer({ carNo, onClose, onOpenJob }) {
  const { byCar, state } = useStore()
  const visits = byCar[normCar(carNo)] || []
  const latest = visits[0]
  const totalBilled = visits.reduce((s, v) => s + v.c.grand, 0)
  const pending = visits.reduce((s, v) => s + v.c.balance, 0)
  const kmData = [...visits].reverse().map((v) => ({ date: fmtShort(v.entryDate), km: Number(v.curKm) || 0 }))
  const payments = visits.flatMap((v) => (v.payments || []).map((p) => ({ ...p, jobNo: v.jobNo }))).sort((a, b) => b.date.localeCompare(a.date))
  return (
    <Drawer open onClose={onClose} width="max-w-2xl"
      title={<div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><Car className="h-4 w-4" /></span><div><h3 className="text-base font-extrabold tracking-tight">{latest?.carNo || carNo}</h3><p className="text-xs text-slate-500">{latest ? `${latest.make} ${latest.model} · ${latest.fuel} · ${latest.owner}` : 'No records'}</p></div></div>}>
      {!latest ? <p className="text-sm text-slate-500">No visits recorded for this vehicle.</p> : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[['Visits', visits.length], ['Last KM', km(latest.curKm)], ['Total Billed', inr(totalBilled)], ['Pending', inr(pending)]].map(([l, v], i) => (
              <div key={l} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-500">{l}</p>
                <p className={cn('mt-0.5 font-extrabold num', i === 3 && pending > 0 && 'text-rose-600')}>{v}</p>
              </div>
            ))}
          </div>
          {kmData.length > 1 && (
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">KM Progression</p>
              <div className="h-36">
                <ResponsiveContainer>
                  <LineChart data={kmData} margin={{ left: 0, right: 8, top: 5, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={52} tickFormatter={(v) => (v / 1000).toFixed(0) + 'k'} />
                    <Tooltip formatter={(v) => km(v)} contentStyle={{ borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12 }} />
                    <Line type="monotone" dataKey="km" stroke="#4F46E5" strokeWidth={2.5} dot={{ r: 4, fill: '#4F46E5' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          <div>
            <p className="mb-3 text-xs font-bold text-slate-600 dark:text-slate-300">Visit Timeline</p>
            <ol className="relative space-y-4 border-l-2 border-slate-100 pl-5 dark:border-slate-800">
              {visits.map((v) => (
                <li key={v.id} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-indigo-600 ring-4 ring-indigo-100 dark:ring-indigo-500/20" />
                  <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button className="text-sm font-bold text-indigo-600 hover:underline" onClick={() => onOpenJob(v.id)}>{v.jobNo}</button>
                        <span className="text-xs text-slate-500">{fmtDate(v.entryDate)}</span>
                      </div>
                      <div className="flex gap-1.5"><Badge tone={statusTone(v.status)}>{JOB_STATUS_LABEL[v.status] || v.status}</Badge><Badge tone={payTone(v.c.payStatus)}>{v.c.payStatus}</Badge></div>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500 num"><Gauge className="mr-1 inline h-3.5 w-3.5" />{km(v.curKm)} → next due {km(v.nextKm)}</p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                      <div><p className="mb-1 font-semibold text-slate-600 dark:text-slate-300"><Wrench className="mr-1 inline h-3.5 w-3.5" />Work done</p>{v.faults.map((f) => <p key={f.name} className="text-slate-500">• {f.name}</p>)}</div>
                      <div><p className="mb-1 font-semibold text-slate-600 dark:text-slate-300"><Package className="mr-1 inline h-3.5 w-3.5" />Parts replaced</p>{v.parts.length ? v.parts.map((p) => <p key={p.id} className="text-slate-500">• {p.name} × {p.qty}</p>) : <p className="text-slate-400">—</p>}</div>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-dashed border-slate-200 pt-2 text-xs dark:border-slate-700 num">
                      <span>Bill <b>{inr(v.c.grand)}</b></span><span>Paid <b className="text-emerald-600">{inr(v.c.paid)}</b></span><span>Due <b className={v.c.balance ? 'text-rose-600' : ''}>{inr(v.c.balance)}</b></span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="mb-2 text-xs font-bold text-slate-600 dark:text-slate-300">Payment History</p>
            {payments.length ? (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {payments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                    <span className="text-slate-500">{fmtDate(p.date)} · {p.jobNo} · {p.mode}{p.remark ? ` · ${p.remark}` : ''}</span>
                    <b className="num text-emerald-600">+{inr(p.amount)}</b>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-400">No payments yet.</p>}
          </div>
        </div>
      )}
    </Drawer>
  )
}

// ---------- Backup ----------
export function BackupModal({ onClose }) {
  const { state, replaceAll, reset, clearAll } = useStore()
  const [stash, setStash] = useState(readStash)
  const { toast, confirm } = useUI()
  const [paste, setPaste] = useState('')
  const fileRef = useRef(null)
  const json = useMemo(() => JSON.stringify({ app: 'national-garage-crm', exportedAt: new Date().toISOString(), data: state }, null, 2), [state])
  const photoIds = state.jobs.flatMap((j) => (j.photos || []).map((p) => p.id))
  const buildJson = async () => JSON.stringify({ app: 'national-garage-crm', exportedAt: new Date().toISOString(), data: state, photos: await getPhotos(photoIds) })
  const doImport = (text) => {
    try {
      const o = JSON.parse(text)
      const d = o.data || o
      if (!Array.isArray(d.jobs) || !Array.isArray(d.parts)) throw new Error('bad')
      if (o.photos) Object.entries(o.photos).forEach(([id, v]) => putPhoto(id, v))
      confirm({ title: 'Import backup?', message: `This will replace current data with ${d.jobs.length} job cards, ${d.parts.length} parts and ${(d.expenses || []).length} expenses.`, yes: 'Import & Replace', tone: 'primary',
        onYes: () => { replaceAll({ techs: [], expenses: [], meta: { nextJobNo: 1001 }, ...d }); toast('Backup imported successfully'); onClose() } })
    } catch (e) { toast('Invalid backup file', 'error') }
  }
  const download = async () => {
    const r = await saveFile(`national-garage-backup-${today()}.json`, await buildJson())
    toast(r === 'saved' ? 'Backup saved' : r === 'declined' ? 'Download cancelled' : 'Download blocked – use Copy JSON', r === 'saved' ? 'success' : 'info')
  }
  return (
    <Modal open onClose={onClose} title="Backup & Restore" sub="Data lives in this browser — turn on cloud backup so it's never lost" width="max-w-xl">
      <CloudPanel onDone={onClose} />
      <p className="mb-2 text-xs font-bold text-slate-500">Manual backup file</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10"><Download className="h-4 w-4" /></span>
          <p className="mt-2 text-sm font-bold">Export JSON Backup</p>
          <p className="mt-0.5 text-xs text-slate-500">{state.jobs.length} jobs · {state.parts.length} parts · {state.expenses.length} expenses · {photoIds.length} photos</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="primary" icon={Download} onClick={download}>Download</Button>
            <Button size="sm" icon={Copy} onClick={async () => toast((await copyText(await buildJson())) ? 'Backup JSON copied (with photos)' : 'Copy failed', 'info')}>Copy JSON</Button>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"><Upload className="h-4 w-4" /></span>
          <p className="mt-2 text-sm font-bold">Import JSON Backup</p>
          <p className="mt-0.5 text-xs text-slate-500">Choose a .json file or paste below</p>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; const r = new FileReader(); r.onload = () => doImport(String(r.result)); r.readAsText(file); e.target.value = '' }} />
          <div className="mt-3"><Button size="sm" icon={FileJson} onClick={() => fileRef.current?.click()}>Choose File</Button></div>
        </div>
      </div>
      <Field label="…or paste backup JSON" className="mt-4">
        <Textarea rows={4} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder='{"app":"national-garage-crm", ...}' className="font-mono text-xs" />
      </Field>
      <div className="mt-3 flex flex-wrap justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          <Button size="sm" variant="ghost" icon={RotateCcw} className="text-rose-600" onClick={() => confirm({ title: 'Clear all data?', message: 'All job cards, udhari, payments, expenses and photos will be removed. Parts list (stock 0), mechanics and logins stay. You can undo this from here.', yes: 'Clear data', onYes: () => { clearAll(); setStash(readStash()); toast('All data cleared — fresh start') } })}>Clear all data</Button>
          {stash && <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => confirm({ title: 'Undo the reset?', message: `Bring back the data from before the reset (${new Date(stash.at).toLocaleString('en-IN')}: ${stash.state.jobs.length} job cards, ${stash.state.expenses.length} expenses).`, yes: 'Undo reset', tone: 'primary', onYes: () => { replaceAll(stash.state); dropStash(); setStash(null); toast('Old data restored'); onClose() } })}>Undo reset</Button>}
          <Button size="sm" variant="ghost" onClick={() => confirm({ title: 'Load demo data?', message: 'Current data will be replaced with National Garage sample/demo data.', yes: 'Load demo', onYes: () => { clearAll(); reset(); setStash(readStash()); toast('Demo data loaded'); onClose() } })}>Load demo data</Button>
        </div>
        <Button size="sm" variant="primary" icon={CheckCircle2} disabled={!paste.trim()} onClick={() => doImport(paste)}>Import pasted JSON</Button>
      </div>
    </Modal>
  )
}
