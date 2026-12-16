import React, { useEffect, useRef, useState } from 'react'
import { Cloud, CloudOff, CloudUpload, Loader2, Copy, Eye, EyeOff, RotateCcw, KeyRound, ShieldCheck, Power } from 'lucide-react'
import { useStore } from './store'
import { useAuth, useNav } from './App'
import { Button, Badge, Input, Field, useUI, cn } from './ui'
import { loadCloud, saveCloud, newKey, cloudSave, cloudList, cloudGet, cloudRestorePhotos, stamp } from './cloud'
import { copyText } from './data'

const EVT = 'ng-cloud-change'
const emit = () => window.dispatchEvent(new Event(EVT))
const ago = (iso) => {
  if (!iso) return ''
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

function useCloud() {
  const [cfg, setCfg] = useState(loadCloud)
  useEffect(() => { const h = () => setCfg(loadCloud()); window.addEventListener(EVT, h); return () => window.removeEventListener(EVT, h) }, [])
  return cfg
}

// ---- background auto-backup + header pill ----
let status = { s: 'idle', msg: '' }
const setStatus = (s, msg = '') => { status = { s, msg }; emit() }

export function CloudSync() {
  const { state } = useStore()
  const { user } = useAuth()
  const nav = useNav()
  const cfg = useCloud()
  const timer = useRef(null)
  const busy = useRef(false)
  const [, force] = useState(0)
  useEffect(() => { const h = () => force((x) => x + 1); window.addEventListener(EVT, h); const t = setInterval(h, 30000); return () => { window.removeEventListener(EVT, h); clearInterval(t) } }, [])

  const run = async () => {
    const c = loadCloud()
    if (!c.enabled || !c.key || busy.current) return
    const st = stamp(state)
    if (st === c.lastStamp) return
    busy.current = true; setStatus('saving')
    try {
      const r = await cloudSave(c.key, state, user.name)
      saveCloud({ ...loadCloud(), lastStamp: st, lastAt: r.at || new Date().toISOString(), lastError: '' })
      setStatus('saved')
    } catch (e) {
      saveCloud({ ...loadCloud(), lastError: String(e.message || e) })
      setStatus('error', String(e.message || e))
      clearTimeout(timer.current); timer.current = setTimeout(run, 120000) // retry in 2 min
    } finally { busy.current = false }
  }
  // debounce: back up 30 s after the last change
  useEffect(() => {
    if (!cfg.enabled || !cfg.key) return
    clearTimeout(timer.current)
    timer.current = setTimeout(run, 30000)
    return () => clearTimeout(timer.current)
  }, [state, cfg.enabled, cfg.key]) // eslint-disable-line
  useEffect(() => { window.__ngBackupNow = run })

  if (!cfg.enabled) return null
  const s = status.s
  const label = s === 'saving' ? 'Backing up…' : s === 'error' ? 'Backup failed' : cfg.lastAt ? `Backed up ${ago(cfg.lastAt)}` : 'Auto backup on'
  return (
    <button onClick={nav.backup} title={s === 'error' ? status.msg : 'Cloud auto-backup (Supabase)'}
      className={cn('hidden md:inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold',
        s === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300')}>
      {s === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : s === 'error' ? <CloudOff className="h-4 w-4" /> : <Cloud className="h-4 w-4" />}{label}
    </button>
  )
}

// ---- panel inside Backup & Restore ----
export function CloudPanel({ onDone }) {
  const { state, replaceAll } = useStore()
  const { user } = useAuth()
  const { toast, confirm } = useUI()
  const cfg = useCloud()
  const [show, setShow] = useState(false)
  const [list, setList] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [connectKey, setConnectKey] = useState('')
  const isOwner = user.role === 'Owner / Admin'

  const refresh = async (key = cfg.key) => {
    if (!key) return
    setErr('')
    try { setList(await cloudList(key)) } catch (e) { setErr(String(e.message || e)); setList([]) }
  }
  useEffect(() => { if (cfg.key) refresh() }, [cfg.key]) // eslint-disable-line

  const turnOn = async () => {
    const key = cfg.key || newKey()
    saveCloud({ ...loadCloud(), enabled: true, key, lastStamp: '' }); emit()
    setShow(true)
    setBusy('save')
    try { const r = await cloudSave(key, state, user.name); saveCloud({ ...loadCloud(), lastStamp: stamp(state), lastAt: r.at, lastError: '' }); emit(); toast('Cloud auto-backup is ON — first backup saved'); refresh(key) }
    catch (e) { setErr(String(e.message || e)); toast('Could not reach the cloud from here', 'error') }
    finally { setBusy('') }
  }
  const backupNow = async () => {
    setBusy('save')
    try { const r = await cloudSave(cfg.key, state, user.name); saveCloud({ ...loadCloud(), lastStamp: stamp(state), lastAt: r.at, lastError: '' }); emit(); toast('Backup saved to cloud'); refresh() }
    catch (e) { setErr(String(e.message || e)); toast('Backup failed', 'error') }
    finally { setBusy('') }
  }
  const restore = (key, b) => confirm({
    title: 'Restore this cloud backup?', tone: 'primary', yes: 'Restore',
    message: `Data on this device will be replaced with the backup from ${new Date(b.created_at).toLocaleString('en-IN')} (${b.jobs} job cards${b.device ? `, ${b.device}` : ''}).`,
    onYes: async () => {
      setBusy('restore')
      try {
        const full = await cloudGet(key, b.id)
        replaceAll(full.data)
        const n = await cloudRestorePhotos(key, full.data)
        saveCloud({ ...loadCloud(), key, enabled: true, lastStamp: stamp(full.data), lastAt: full.created_at }); emit()
        toast(`Restored ${full.data.jobs.length} job cards${n ? ` + ${n} photos` : ''}`)
        onDone?.()
      } catch (e) { toast('Restore failed: ' + (e.message || e), 'error') }
      finally { setBusy('') }
    },
  })
  const connect = async () => {
    const key = connectKey.trim().toUpperCase()
    if (key.length < 20) return toast('Enter the full garage key', 'error')
    setBusy('connect')
    try {
      const l = await cloudList(key)
      if (!l.length) return toast('No backups found for this key', 'error')
      setBusy('')
      restore(key, l[0])
    } catch (e) { toast('Could not connect: ' + (e.message || e), 'error') }
    finally { setBusy('') }
  }

  return (
    <div className="mb-4 rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-4 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:to-slate-900">
      <div className="flex flex-wrap items-start gap-3">
        <span className="lv-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white"><CloudUpload className="h-4 w-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Auto Cloud Backup <span className="font-medium text-slate-500">· Supabase database</span></p>
          <p className="text-xs text-slate-500">{cfg.enabled ? 'Every change is backed up automatically (30 sec after you stop editing). Last 60 backups are kept, photos included.' : 'Save every change automatically to your online database, so nothing is lost if this phone or computer breaks.'}</p>
        </div>
        {cfg.enabled ? <Badge tone="emerald" dot>ON{cfg.lastAt ? ` · ${ago(cfg.lastAt)}` : ''}</Badge> : <Badge tone="slate">OFF</Badge>}
      </div>

      {err && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Cloud not reachable: {err}. Cloud backup works on the live site (national-garage-crm.vercel.app) and the downloaded app — not inside the Claude preview.</p>}

      {cfg.key && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500"><KeyRound className="h-3.5 w-3.5" />Garage key — needed to restore on another phone/computer. Keep it private.</p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="flex-1 truncate rounded bg-slate-100 px-2 py-1.5 font-mono text-sm font-bold tracking-wide dark:bg-slate-800">{show ? cfg.key : cfg.key.slice(0, 6) + '-••••••-••••••-••••••'}</code>
            <Button size="icon" variant="ghost" icon={show ? EyeOff : Eye} onClick={() => setShow(!show)} aria-label="Show key" />
            <Button size="icon" variant="ghost" icon={Copy} onClick={async () => toast((await copyText(cfg.key)) ? 'Garage key copied — save it somewhere safe' : 'Copy failed', 'info')} aria-label="Copy key" />
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {!cfg.enabled && isOwner && <Button variant="brand" icon={Cloud} disabled={!!busy} onClick={turnOn}>{busy === 'save' ? 'Turning on…' : 'Turn ON Auto Backup'}</Button>}
        {cfg.enabled && <Button variant="primary" icon={busy === 'save' ? Loader2 : CloudUpload} disabled={!!busy} onClick={backupNow}>Backup now</Button>}
        {cfg.enabled && isOwner && <Button icon={Power} onClick={() => { saveCloud({ ...loadCloud(), enabled: false }); emit(); toast('Auto backup turned off on this device', 'info') }}>Turn off</Button>}
        {!cfg.enabled && !isOwner && <p className="text-xs text-slate-500">Ask the owner to turn on cloud backup.</p>}
      </div>

      {cfg.key && list && list.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">Cloud backups ({list.length})</p>
          <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-950">
            {list.slice(0, 20).map((b) => (
              <div key={b.id} className="flex items-center gap-2 px-3 py-2 text-xs">
                <span className="min-w-0 flex-1"><b>{new Date(b.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</b> <span className="text-slate-500">· {b.jobs} jobs · {b.photos || 0} photos · {b.by_user} · {b.device}</span></span>
                {isOwner && <Button size="sm" variant="ghost" icon={RotateCcw} disabled={!!busy} onClick={() => restore(cfg.key, b)}>Restore</Button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {!cfg.key && isOwner && (
        <div className="mt-4 border-t border-indigo-100 pt-3 dark:border-indigo-500/20">
          <Field label="New phone / computer? Restore from cloud with your garage key">
            <div className="flex gap-2">
              <Input value={connectKey} onChange={(e) => setConnectKey(e.target.value)} placeholder="NG-XXXXXX-XXXXXX-XXXXXX-XXXXXX" className="flex-1 font-mono uppercase" />
              <Button icon={busy === 'connect' ? Loader2 : RotateCcw} disabled={!!busy} onClick={connect}>Restore</Button>
            </div>
          </Field>
        </div>
      )}
      <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-400"><ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />Backups are saved under your secret garage key — without the key nobody can read them.</p>
    </div>
  )
}
