import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { X, CheckCircle2, AlertTriangle, Info } from 'lucide-react'

export const cn = (...a) => a.filter(Boolean).join(' ')

export function Button({ variant = 'secondary', size = 'md', className, icon: Icon, children, ...p }) {
  const v = {
    primary: 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white hover:from-indigo-500 hover:to-indigo-500 shadow-md shadow-indigo-600/25 border border-indigo-600',
    brand: 'lv-grad text-white shadow-lg shadow-pink-500/25 border border-white/20 hover:brightness-110',
    wa: 'bg-[#25D366] text-white hover:bg-[#1fb957] border border-[#1fb957] shadow-sm shadow-emerald-600/20',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 shadow-xs dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800',
    ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 border border-transparent',
    danger: 'bg-rose-600 text-white hover:bg-rose-500 border border-rose-600',
    soft: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20',
    success: 'bg-emerald-600 text-white hover:bg-emerald-500 border border-emerald-600',
  }[variant]
  const s = { sm: 'h-8 px-2.5 text-xs gap-1.5 rounded-lg', md: 'h-10 px-3.5 text-sm gap-2 rounded-lg', lg: 'h-11 px-5 text-sm gap-2 rounded-xl', icon: 'h-9 w-9 rounded-lg justify-center' }[size]
  return (
    <button type="button" className={cn('inline-flex items-center font-semibold transition-all active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 whitespace-nowrap', v, s, className)} {...p}>
      {Icon && <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2.2} />}
      {children}
    </button>
  )
}

const TONES = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/20',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/30',
  gold: 'premium-chip ring-amber-600/30',
}
export function Badge({ tone = 'slate', dot, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap', TONES[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  )
}
export const statusTone = (s) => ({ 'Pending Estimate': 'slate', 'In Progress': 'indigo', 'Waiting for Parts': 'amber', 'Ready for Delivery': 'blue', Delivered: 'emerald' }[s] || 'slate')
export const payTone = (s) => ({ 'Fully Paid': 'emerald', 'Partial Udhari': 'amber', Unpaid: 'rose' }[s] || 'slate')
export const techTone = (s) => ({ Available: 'emerald', Busy: 'amber', 'On Leave': 'rose' }[s] || 'slate')

export function Card({ className, children, ...p }) {
  return <div className={cn('rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900', className)} {...p}>{children}</div>
}
export function CardHeader({ title, sub, icon: Icon, right, className }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 px-5 pt-4 pb-3', className)}>
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"><Icon className="h-4 w-4" /></span>}
        <div className="min-w-0">
          <h3 className="text-[15px] font-bold tracking-tight truncate">{title}</h3>
          {sub && <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

export const inputCls = 'w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 dark:bg-slate-950 dark:border-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500'
const fixW = (cls, className) => /(^|\s)(w-|min-w-|flex-1)/.test(className || '') ? cls.replace('w-full ', '') : cls
export const Input = React.forwardRef(function Input({ className, ...p }, ref) { return <input ref={ref} className={cn(fixW(inputCls, className), className)} {...p} /> })
export function Select({ className, options, ...p }) {
  return (
    <select className={cn(fixW(inputCls, className), 'pr-8 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%2394a3b8%27 stroke-width=%272%27%3E%3Cpath d=%27m4 6 4 4 4-4%27/%3E%3C/svg%3E")] bg-no-repeat bg-[right_.6rem_center]', className)} {...p}>
      {options.map((o) => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}
export function Textarea({ className, ...p }) { return <textarea className={cn(inputCls, 'h-auto min-h-[80px] py-2', className)} {...p} /> }
export function Field({ label, hint, className, children }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  )
}
export function MoneyInput({ value, onChange, className, ...p }) {
  return (
    <div className={cn('relative', className)}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
      <Input type="number" inputMode="decimal" min="0" className="pl-7 num" value={value} onChange={(e) => onChange(e.target.value)} {...p} />
    </div>
  )
}

export function Toggle({ checked, onChange, label, sub }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 text-left group">
      {(label || sub) && <span className="min-w-0"><span className="block text-sm font-semibold">{label}</span>{sub && <span className="block text-xs text-slate-500 dark:text-slate-400">{sub}</span>}</span>}
      <span className={cn('relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </span>
    </button>
  )
}

export function Segmented({ value, onChange, options, className, size = 'md' }) {
  return (
    <div className={cn('inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 max-w-full overflow-x-auto scrollbar-none', className)}>
      {options.map((o) => {
        const val = typeof o === 'string' ? o : o.value
        const lab = typeof o === 'string' ? o : o.label
        const active = value === val
        return (
          <button type="button" key={val} onClick={() => onChange(val)}
            className={cn('rounded-lg font-semibold transition-all whitespace-nowrap', size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
              active ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-950 dark:text-indigo-300' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200')}>
            {lab}
          </button>
        )
      })}
    </div>
  )
}

export function Pills({ value, onChange, options }) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-none pb-0.5">
      {options.map((o) => {
        const val = typeof o === 'string' ? o : o.value
        const lab = typeof o === 'string' ? o : o.label
        return (
          <button key={val} type="button" onClick={() => onChange(val)}
            className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
              value === val ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300')}>
            {lab}
          </button>
        )
      })}
    </div>
  )
}

function useEsc(onClose) {
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose?.(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [onClose])
  // lock page scroll behind an open dialog so the page doesn't move underneath
  useEffect(() => {
    if (!onClose) return
    const b = document.body, prev = b.style.overflow
    b.style.overflow = 'hidden'
    return () => { b.style.overflow = prev }
  }, [!!onClose])
}

export function Modal({ open, onClose, title, sub, children, footer, width = 'max-w-lg' }) {
  useEsc(open ? onClose : null)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] animate-fadeIn" onClick={onClose} />
      <div className={cn('relative w-full rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5 animate-zoomIn dark:bg-slate-900 dark:ring-white/10 max-h-[92vh] flex flex-col', width)}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div><h3 className="text-base font-bold tracking-tight">{title}</h3>{sub && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}</div>
          <Button variant="ghost" size="icon" icon={X} onClick={onClose} aria-label="Close" />
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 dark:border-slate-800">{footer}</div>}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, title, sub, children, footer, width = 'max-w-xl' }) {
  useEsc(open ? onClose : null)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[55]">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] animate-fadeIn" onClick={onClose} />
      <div className={cn('absolute right-0 top-0 h-full w-full bg-white shadow-2xl animate-slideIn dark:bg-slate-900 flex flex-col', width)}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">{typeof title === 'string' ? <h3 className="text-base font-bold tracking-tight">{title}</h3> : title}{sub && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}</div>
          <Button variant="ghost" size="icon" icon={X} onClick={onClose} aria-label="Close" />
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3 dark:border-slate-800">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Toasts + Confirm ----------
const UICtx = createContext(null)
export const useUI = () => useContext(UICtx)
export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [confirmState, setConfirm] = useState(null)
  const toast = useCallback((msg, type = 'success') => {
    const id = Math.random()
    setToasts((t) => [...t, { id, msg, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])
  const confirm = useCallback((opts) => setConfirm(opts), [])
  const icons = { success: CheckCircle2, error: AlertTriangle, info: Info }
  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-[80] flex flex-col items-end gap-2">
        {toasts.map((t) => {
          const I = icons[t.type] || Info
          return (
            <div key={t.id} className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl animate-up dark:bg-white dark:text-slate-900">
              <I className={cn('h-4 w-4', t.type === 'error' ? 'text-rose-400' : t.type === 'info' ? 'text-sky-400' : 'text-emerald-400')} />{t.msg}
            </div>
          )
        })}
      </div>
      <Modal open={!!confirmState} onClose={() => setConfirm(null)} title={confirmState?.title || 'Are you sure?'} width="max-w-sm"
        footer={<><Button onClick={() => setConfirm(null)}>Cancel</Button><Button variant={confirmState?.tone === 'primary' ? 'primary' : 'danger'} onClick={() => { confirmState?.onYes?.(); setConfirm(null) }}>{confirmState?.yes || 'Delete'}</Button></>}>
        <p className="text-sm text-slate-600 dark:text-slate-300">{confirmState?.message}</p>
      </Modal>
    </UICtx.Provider>
  )
}

export function Empty({ icon: Icon, title, sub, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800"><Icon className="h-5 w-5" /></span>}
      <p className="text-sm font-semibold">{title}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Avatar({ name, className, tone = 0 }) {
  const tones = ['from-indigo-500 to-violet-500', 'from-sky-500 to-indigo-500', 'from-emerald-500 to-teal-500', 'from-amber-500 to-orange-500', 'from-rose-500 to-pink-500']
  return (
    <span className={cn('grid place-items-center rounded-full bg-gradient-to-br font-bold text-white', tones[tone % tones.length], className)}>
      {(name || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
    </span>
  )
}

export function Stat({ label, value, icon: Icon, tone = 'indigo', foot, className, onClick }) {
  const t = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300',
    blue: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300',
  }[tone]
  return (
    <Card className={cn('p-4 sm:p-5 transition hover:shadow-sm', onClick && 'cursor-pointer hover:border-slate-300 dark:hover:border-slate-700', className)} onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', t)}><Icon className="h-[18px] w-[18px]" /></span>}
      </div>
      <p className="mt-1 text-2xl sm:text-[28px] font-extrabold tracking-tight num leading-tight">{value}</p>
      {foot && <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">{foot}</div>}
    </Card>
  )
}

export function Stepper({ value, onChange, min = 0 }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-950">
      <button type="button" className="h-8 w-8 text-slate-500 hover:text-slate-900 dark:hover:text-white text-lg leading-none" onClick={() => onChange(Math.max(min, (Number(value) || 0) - 1))}>−</button>
      <input className="w-10 bg-transparent text-center text-sm font-semibold num focus:outline-none" value={value} inputMode="numeric"
        onChange={(e) => onChange(Math.max(min, parseInt(e.target.value.replace(/\D/g, '') || '0', 10)))} />
      <button type="button" className="h-8 w-8 text-slate-500 hover:text-slate-900 dark:hover:text-white text-lg leading-none" onClick={() => onChange((Number(value) || 0) + 1)}>+</button>
    </div>
  )
}

export function PageHeader({ title, sub, actions }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function SegmentBadge({ segment, className }) {
  if (segment !== 'Premium') return null
  return <Badge tone="gold" className={className}>★ Premium</Badge>
}
