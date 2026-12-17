import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { LayoutDashboard, ClipboardList, Package, Users, Wallet, Receipt, Car, Search, Plus, Sun, Moon, DatabaseBackup, Menu, ChevronsLeft, ChevronsRight, Wrench, X, LogOut, UserCog, KeyRound, AlertTriangle } from 'lucide-react'
import { StoreProvider, useStore } from './store'
import { UIProvider, Button, Badge, Avatar, cn, statusTone, SegmentBadge } from './ui'
import { ReceivePaymentModal, ExpenseModal, PartDrawer, HistoryDrawer, BackupModal, TechModal } from './modals'
import { normCar, inr, JOB_STATUS_LABEL } from './data'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Manpower from './pages/Manpower'
import Jobs from './pages/Jobs'
import JobEditor from './pages/JobEditor'
import Udhari from './pages/Udhari'
import Expenses from './pages/Expenses'
import Vehicles from './pages/Vehicles'
import PrintView from './pages/PrintView'
import Login from './pages/Login'
import UsersPage, { ChangePasswordModal } from './pages/Users'
import WhatsAppModal from './pages/WhatsAppModal'
import { CloudSync } from './cloudui'

const NavCtx = createContext(null)
export const useNav = () => useContext(NavCtx)
const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'jobs', label: 'Job Cards', icon: ClipboardList },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'manpower', label: 'Manpower', icon: Users },
  { id: 'udhari', label: 'Udhari & Payments', icon: Wallet },
  { id: 'expenses', label: 'Daily Expenses', icon: Receipt },
  { id: 'users', label: 'Staff Logins', icon: UserCog, admin: true },
]

function useTheme() {
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('ng-theme') === 'dark' } catch (e) { return false } })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    try { localStorage.setItem('ng-theme', dark ? 'dark' : 'light') } catch (e) {}
  }, [dark])
  return [dark, setDark]
}

function Shell() {
  const store = useStore()
  const { user, logout } = useAuth()
  const navItems = NAV.filter((n) => !n.admin || user.role === 'Owner / Admin')
  const [view, setView] = useState(() => { const h = location.hash.slice(1); return NAV.some((n) => n.id === h && (!n.admin || user.role === 'Owner / Admin')) ? h : 'dashboard' })
  const [editing, setEditing] = useState(null) // { id } or { id: null, carNo? }
  const [modal, setModal] = useState(null) // {type, ...}
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [dark, setDark] = useTheme()

  useEffect(() => {
    const h = () => { const v = location.hash.slice(1); if (NAV.some((n) => n.id === v)) { setView(v); setEditing(null) } }
    window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h)
  }, [])
  // stop the mouse wheel from changing number inputs (and the page from feeling stuck/jumpy)
  useEffect(() => {
    const w = () => { const a = document.activeElement; if (a && a.tagName === 'INPUT' && a.type === 'number') a.blur() }
    window.addEventListener('wheel', w, { passive: true }); return () => window.removeEventListener('wheel', w)
  }, [])
  const go = (v) => { setView(v); setEditing(null); setMobileNav(false); try { history.replaceState(null, '', '#' + v) } catch (e) { location.hash = v } ; window.scrollTo({ top: 0 }) }

  const nav = useMemo(() => ({
    go, view,
    newJob: (carNo = '') => { setEditing({ id: null, carNo }); setModal(null); setMobileNav(false); window.scrollTo({ top: 0 }) },
    openJob: (id) => { setEditing({ id }); setModal(null); window.scrollTo({ top: 0 }) },
    closeJob: () => { setEditing(null); setView((v) => v) },
    history: (carNo) => setModal({ type: 'history', carNo }),
    pay: (jobId) => setModal({ type: 'pay', jobId }),
    expense: (expense) => setModal({ type: 'expense', expense }),
    part: (part) => setModal({ type: 'part', part }),
    tech: (tech) => setModal({ type: 'tech', tech }),
    print: (jobId, kind) => setModal({ type: 'print', jobId, kind }),
    backup: () => setModal({ type: 'backup' }),
    whatsapp: (jobId, kind, ref) => setModal({ type: 'wa', jobId, kind, ref }),
  }), [view]) // eslint-disable-line

  const pending = store.jobsWithCalc.filter((j) => j.c.balance > 0).length
  const close = () => setModal(null)

  const Sidebar = ({ mobile }) => renderSidebar(mobile)
  const renderSidebar = (mobile) => (
    <aside className={cn('flex h-full flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900', mobile ? 'w-72' : collapsed ? 'w-[76px]' : 'w-64', 'transition-[width] duration-200')}>
      <div className={cn('flex h-16 items-center gap-2.5 px-4', collapsed && !mobile && 'justify-center px-0')}>
        <span className="lv-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-md shadow-pink-500/30"><Wrench className="h-[18px] w-[18px]" strokeWidth={2.4} /></span>
        {(!collapsed || mobile) && <div className="leading-tight"><p className="text-[15px] font-extrabold tracking-tight">National Garage</p><p className="text-[11px] font-medium text-slate-500">4-Wheeler Workshop CRM</p></div>}
        {mobile && <button className="ml-auto p-2 text-slate-500" onClick={() => setMobileNav(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navItems.map((n) => {
          const active = view === n.id && !editing || (n.id === 'jobs' && editing)
          return (
            <button key={n.id} onClick={() => go(n.id)} title={collapsed ? n.label : undefined}
              className={cn('group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                collapsed && !mobile && 'justify-center px-0',
                active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100')}>
              {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-600" />}
              <n.icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2.1} />
              {(!collapsed || mobile) && <span className="truncate">{n.label}</span>}
              {(!collapsed || mobile) && n.id === 'udhari' && pending > 0 && <span className="ml-auto rounded-full bg-rose-100 px-1.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">{pending}</span>}
            </button>
          )
        })}
      </nav>
      <div className={cn('border-t border-slate-100 p-3 dark:border-slate-800', collapsed && !mobile && 'px-2')}>
        <div className={cn('flex items-center gap-2.5 rounded-xl p-2', collapsed && !mobile && 'flex-col p-1')}>
          <Avatar name={user.name} className="h-9 w-9 shrink-0 text-xs" />
          {(!collapsed || mobile) && <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-[11px] text-slate-500">{user.role}</p></div>}
          <button onClick={() => setModal({ type: 'pass' })} title="Change password" aria-label="Change password" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"><KeyRound className="h-4 w-4" /></button>
          <button onClick={logout} title="Log out" aria-label="Log out" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
      {!mobile && (
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <button onClick={() => setCollapsed(!collapsed)} className={cn('flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800', collapsed && 'justify-center')}>
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" />Collapse</>}
          </button>
        </div>
      )}
    </aside>
  )

  return (
    <NavCtx.Provider value={nav}>
      <div className="lv-glow" />
      <div className="relative flex min-h-screen">
        <div className="sticky top-0 hidden h-screen lg:block no-print">{renderSidebar(false)}</div>
        {mobileNav && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-slate-950/40 animate-fadeIn" onClick={() => setMobileNav(false)} />
            <div className="absolute inset-y-0 left-0 animate-slideLeft">{renderSidebar(true)}</div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/70">
            <div className="flex h-16 items-center gap-2 px-3 sm:px-6">
              <Button variant="ghost" size="icon" icon={Menu} className="lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open menu" />
              <GlobalSearch />
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <CloudSync />
                <Button variant="primary" icon={Plus} onClick={() => nav.newJob()} className="hidden sm:inline-flex">New Job Card</Button>
                <Button variant="primary" size="icon" icon={Plus} onClick={() => nav.newJob()} className="sm:hidden" aria-label="New Job Card" />
                <Button variant="secondary" icon={DatabaseBackup} onClick={nav.backup} className="hidden md:inline-flex">Backup</Button>
                <Button variant="secondary" size="icon" icon={DatabaseBackup} onClick={nav.backup} className="md:hidden" aria-label="Backup" />
                <Button variant="secondary" size="icon" icon={dark ? Sun : Moon} onClick={() => setDark(!dark)} aria-label="Toggle theme" />
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1400px] flex-1 px-3 py-5 sm:px-6 sm:py-7">
            {user.defaultPass && !user.passHash && (
              <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1"><span className="sm:hidden">Default password in use — please change it.</span><span className="hidden sm:inline">You are signed in with the default password <b>admin@123</b>. Anyone who knows it can open this app.</span></span>
                <Button size="sm" variant="primary" icon={KeyRound} onClick={() => setModal({ type: 'pass' })}>Change</Button>
              </div>
            )}
            {editing ? <JobEditor key={editing.id || 'new' + (editing.carNo || '')} jobId={editing.id} initialCar={editing.carNo} /> : (
              <div key={view} className="animate-fadeIn">
                {view === 'dashboard' && <Dashboard />}
                {view === 'jobs' && <Jobs />}
                {view === 'vehicles' && <Vehicles />}
                {view === 'inventory' && <Inventory />}
                {view === 'manpower' && <Manpower />}
                {view === 'udhari' && <Udhari />}
                {view === 'expenses' && <Expenses />}
                {view === 'users' && <UsersPage />}
              </div>
            )}
          </main>
        </div>
      </div>
      {modal?.type === 'pay' && <ReceivePaymentModal jobId={modal.jobId} onClose={close} />}
      {modal?.type === 'expense' && <ExpenseModal expense={modal.expense} onClose={close} />}
      {modal?.type === 'part' && <PartDrawer part={modal.part} onClose={close} />}
      {modal?.type === 'tech' && <TechModal tech={modal.tech} onClose={close} />}
      {modal?.type === 'history' && <HistoryDrawer carNo={modal.carNo} onClose={close} onOpenJob={nav.openJob} />}
      {modal?.type === 'backup' && <BackupModal onClose={close} />}
      {modal?.type === 'print' && <PrintView jobId={modal.jobId} kind={modal.kind} onClose={close} />}
      {modal?.type === 'pass' && <ChangePasswordModal onClose={close} />}
      {modal?.type === 'wa' && <WhatsAppModal key={modal.jobId + modal.kind + (modal.ref || '')} jobId={modal.jobId} kind={modal.kind} refId={modal.ref} onClose={close} />}
    </NavCtx.Provider>
  )
}

function GlobalSearch() {
  const { jobsWithCalc, state, byCar } = useStore()
  const nav = useNav()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ref.current?.querySelector('input')?.focus(); setOpen(true) } }
    document.addEventListener('mousedown', h); window.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); window.removeEventListener('keydown', k) }
  }, [])
  const t = q.trim().toLowerCase()
  const nq = normCar(q)
  const cars = t ? Object.values(byCar).map((v) => v[0]).filter((j) => (nq && normCar(j.carNo).includes(nq)) || j.owner.toLowerCase().includes(t) || (j.mobile || '').replace(/\s/g, '').includes(t.replace(/\s/g, ''))).slice(0, 5) : []
  const jobs = t ? jobsWithCalc.filter((j) => j.jobNo.toLowerCase().includes(t)).slice(0, 3) : []
  const parts = t ? state.parts.filter((p) => p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t)).slice(0, 5) : []
  const none = t && !cars.length && !parts.length && !jobs.length
  const pick = (fn) => { fn(); setQ(''); setOpen(false) }
  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
        placeholder="Search car no, owner, part…" className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-12 text-[15px] sm:text-sm placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:focus:bg-slate-900" />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 text-[10px] font-semibold text-slate-400 sm:block dark:border-slate-700 dark:bg-slate-800">Ctrl K</kbd>
      {open && t && (
        <div className="absolute left-0 right-0 top-12 z-50 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl animate-zoomIn dark:border-slate-800 dark:bg-slate-900 min-w-[300px]">
          {cars.length > 0 && <p className="px-2 pb-1 pt-1 text-[11px] font-bold text-slate-400">Vehicles</p>}
          {cars.map((j) => (
            <button key={j.id} onClick={() => pick(() => nav.history(j.carNo))} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10"><Car className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5 text-sm font-bold">{j.carNo}<SegmentBadge segment={j.segment} /></span><span className="block truncate text-xs text-slate-500">{j.owner} · {j.make} {j.model}</span></span>
              <Badge tone={statusTone(j.status)}>{JOB_STATUS_LABEL[j.status] || j.status}</Badge>
            </button>
          ))}
          {jobs.length > 0 && <p className="px-2 pb-1 pt-2 text-[11px] font-bold text-slate-400">Job Cards</p>}
          {jobs.map((j) => (
            <button key={j.id} onClick={() => pick(() => nav.openJob(j.id))} className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
              <span><b>{j.jobNo}</b> <span className="text-slate-500">· {j.carNo}</span></span><span className="num text-xs text-slate-500">{inr(j.c.grand)}</span>
            </button>
          ))}
          {parts.length > 0 && <p className="px-2 pb-1 pt-2 text-[11px] font-bold text-slate-400">Spare Parts</p>}
          {parts.map((p) => (
            <button key={p.id} onClick={() => pick(() => nav.part(p))} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800"><Package className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.sku} · {inr(p.sell)}</span></span>
              <Badge tone={p.stock <= p.min ? 'rose' : 'emerald'}>{p.stock} in stock</Badge>
            </button>
          ))}
          {none && (
            <div className="px-3 py-4 text-center">
              <p className="text-sm text-slate-500">No match for “{q}”</p>
              {nq.length >= 6 && <Button size="sm" variant="soft" icon={Plus} className="mt-2" onClick={() => pick(() => nav.newJob(q))}>New Job Card for {q.toUpperCase()}</Button>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function AuthGate() {
  const { state } = useStore()
  const [uid, setUid] = useState(() => { try { return localStorage.getItem('ng-session') || '' } catch (e) { return '' } })
  useTheme()
  const user = (state.users || []).find((u) => u.id === uid && !u.disabled)
  const login = (u) => { setUid(u.id); try { localStorage.setItem('ng-session', u.id) } catch (e) {} }
  const logout = () => { setUid(''); try { localStorage.removeItem('ng-session') } catch (e) {} }
  if (!user) return <Login onLogin={login} />
  return <AuthCtx.Provider value={{ user, logout }}><Shell /></AuthCtx.Provider>
}

export default function App() {
  return (
    <UIProvider>
      <StoreProvider>
        <AuthGate />
      </StoreProvider>
    </UIProvider>
  )
}
