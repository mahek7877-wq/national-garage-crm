import React, { useMemo } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts'
import { Car, ShieldCheck, Wallet, TrendingUp, TrendingDown, IndianRupee, PackageX, Plus, Receipt, Package, ClipboardList, ArrowUpRight, Printer, MessageCircle, Users, HandCoins } from 'lucide-react'
import { useStore } from '../store'
import { useNav, useAuth } from '../App'
import { Card, CardHeader, Badge, Button, Stat, Avatar, statusTone, payTone, techTone, useUI, cn } from '../ui'
import { inr, today, daysAgo, fmtShort, parseYmd, JOB_STATUS_LABEL, reminderText, copyText, waLink, waNumber } from '../data'

export default function Dashboard() {
  const { state, jobsWithCalc, allPayments, adjustStock, logWhatsApp } = useStore()
  const nav = useNav()
  const { toast } = useUI()
  const { user } = useAuth()
  const t = today()

  const k = useMemo(() => {
    const active = jobsWithCalc.filter((j) => j.status !== 'Delivered')
    const claims = jobsWithCalc.filter((j) => j.insurance?.enabled && j.insurance.status !== 'Settled')
    const pending = jobsWithCalc.reduce((s, j) => s + j.c.balance, 0)
    const pendingCount = jobsWithCalc.filter((j) => j.c.balance > 0).length
    const todayColl = allPayments.filter((p) => p.date === t).reduce((s, p) => s + Number(p.amount), 0)
    const todayExp = state.expenses.filter((e) => e.date === t).reduce((s, e) => s + Number(e.amount), 0)
    const month = t.slice(0, 7)
    const mColl = allPayments.filter((p) => p.date.startsWith(month)).reduce((s, p) => s + Number(p.amount), 0)
    const mExp = state.expenses.filter((e) => e.date.startsWith(month)).reduce((s, e) => s + Number(e.amount), 0)
    const low = state.parts.filter((p) => Number(p.stock) <= Number(p.min))
    const yColl = allPayments.filter((p) => p.date === daysAgo(1)).reduce((s, p) => s + Number(p.amount), 0)
    return { active, claims, pending, pendingCount, todayColl, todayExp, mColl, mExp, low, yColl }
  }, [jobsWithCalc, allPayments, state.expenses, state.parts, t])

  const chart = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = daysAgo(6 - i)
    return {
      day: i === 6 ? 'Today' : parseYmd(d).toLocaleDateString('en-IN', { weekday: 'short' }),
      date: fmtShort(d),
      Collection: allPayments.filter((p) => p.date === d).reduce((s, p) => s + Number(p.amount), 0),
      Expenses: state.expenses.filter((e) => e.date === d).reduce((s, e) => s + Number(e.amount), 0),
    }
  }), [allPayments, state.expenses])

  const cats = useMemo(() => {
    const m = {}
    state.expenses.filter((e) => e.date.startsWith(t.slice(0, 7))).forEach((e) => { m[e.category] = (m[e.category] || 0) + Number(e.amount) })
    const total = Object.values(m).reduce((a, b) => a + b, 0) || 1
    return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([c, v]) => ({ c, v, pct: (v / total) * 100 }))
  }, [state.expenses, t])

  const recent = [...jobsWithCalc].sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || '') || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 7)
  const udhari = jobsWithCalc.filter((j) => j.c.balance > 0).sort((a, b) => b.c.balance - a.c.balance).slice(0, 5)
  const net = k.mColl - k.mExp
  const diff = k.todayColl - k.yColl

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{parseYmd(t).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight">Namaste, <span className="lv-text">{user.name.split(' ')[0]}</span> 👋</h1>
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-3 px-3 sm:mx-0 sm:px-0">
          <Button variant="brand" icon={Plus} onClick={() => nav.newJob()}>New Job Card</Button>
          <Button icon={HandCoins} onClick={() => udhari[0] ? nav.pay(udhari[0].id) : toast('No pending udhari 🎉', 'info')}>Receive Udhari</Button>
          <Button icon={Receipt} onClick={() => nav.expense()}>Add Expense</Button>
          <Button icon={Package} onClick={() => nav.part()}>Add Spare Part</Button>
        </div>
      </div>

      {/* Bento KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Active Vehicles in Garage" value={k.active.length} icon={Car} tone="indigo" onClick={() => nav.go('jobs')}
          foot={<span>{k.active.filter((j) => j.segment === 'Premium').length} premium · {k.active.filter((j) => j.status === 'Ready for Delivery').length} ready for delivery</span>} />
        <Stat label="Active Insurance Claims" value={k.claims.length} icon={ShieldCheck} tone="violet" onClick={() => nav.go('jobs')}
          foot={<span>{k.claims.filter((j) => j.insurance.status === 'Survey Pending').length} survey pending</span>} />
        <Stat label="Total Pending Udhari" value={inr(k.pending)} icon={Wallet} tone="rose" onClick={() => nav.go('udhari')}
          foot={<span>{k.pendingCount} customers to collect</span>} />
        <Stat label="Low Stock Alerts" value={k.low.length} icon={PackageX} tone={k.low.length ? 'amber' : 'emerald'} onClick={() => nav.go('inventory')}
          foot={<span>{k.low.length ? 'Parts at or below min level' : 'All parts well stocked'}</span>} />
        <Card className="col-span-2 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today's Collection vs Expense</p>
            <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', diff >= 0 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300')}>
              {diff >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{inr(Math.abs(diff))} vs yesterday
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <div><p className="text-[11px] font-semibold text-emerald-600">Collection</p><p className="text-2xl sm:text-[28px] font-extrabold num tracking-tight">{inr(k.todayColl)}</p></div>
            <div><p className="text-[11px] font-semibold text-rose-600">Expense</p><p className="text-2xl sm:text-[28px] font-extrabold num tracking-tight">{inr(k.todayExp)}</p></div>
          </div>
          <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="bg-emerald-500 transition-all" style={{ width: `${(k.todayColl / Math.max(1, k.todayColl + k.todayExp)) * 100}%` }} />
            <div className="bg-rose-400 transition-all" style={{ width: `${(k.todayExp / Math.max(1, k.todayColl + k.todayExp)) * 100}%` }} />
          </div>
        </Card>
        <Card className="col-span-2 overflow-hidden p-0">
          <div className="lv-grad flex h-full flex-col justify-between p-4 sm:p-5 text-white">
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold text-white/85">Net Cash / Profit · This Month</p>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><IndianRupee className="h-[18px] w-[18px]" /></span>
            </div>
            <p className="mt-1 text-[28px] sm:text-[32px] font-extrabold num tracking-tight">{net < 0 ? '−' : ''}{inr(Math.abs(net))}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/85 num">
              <span>Collected <b className="text-white">{inr(k.mColl)}</b></span>
              <span>Expenses <b className="text-white">{inr(k.mExp)}</b></span>
              <span>Margin <b className="text-white">{k.mColl ? Math.round((net / k.mColl) * 100) : 0}%</b></span>
            </div>
          </div>
        </Card>
      </div>

      {/* Analytics */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Cashflow · Last 7 Days" sub="Collections received vs garage expenses" icon={TrendingUp} />
          <div className="h-64 px-2 pb-3">
            <ResponsiveContainer>
              <BarChart data={chart} barGap={4} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`} />
                <Tooltip cursor={{ fill: 'rgba(99,102,241,.06)' }} formatter={(v) => inr(v)} labelFormatter={(l, p) => p?.[0]?.payload?.date || l} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, boxShadow: '0 8px 24px rgba(15,23,42,.08)' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Collection" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="Expenses" fill="#FB7185" radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <CardHeader title="Expenses by Category" sub="This month" icon={Receipt} right={<Button size="sm" variant="ghost" onClick={() => nav.go('expenses')}>View</Button>} />
          <div className="space-y-3 px-5 pb-5">
            {cats.length ? cats.slice(0, 6).map((x, i) => (
              <div key={x.c}>
                <div className="flex justify-between gap-2 text-xs"><span className="truncate font-medium text-slate-600 dark:text-slate-300">{x.c}</span><b className="num">{inr(x.v)}</b></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full" style={{ width: `${Math.max(3, x.pct)}%`, background: ['#4F46E5', '#8B5CF6', '#F43F5E', '#F59E0B', '#10B981', '#0EA5E9'][i] }} /></div>
              </div>
            )) : <p className="text-sm text-slate-400">No expenses this month.</p>}
          </div>
        </Card>
      </div>

      {/* Recent jobs + udhari */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader title="Recent Job Cards" icon={ClipboardList} right={<Button size="sm" variant="ghost" icon={ArrowUpRight} onClick={() => nav.go('jobs')}>All jobs</Button>} />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-y border-slate-100 bg-slate-50/60 text-left text-[11px] font-bold text-slate-500 dark:border-slate-800 dark:bg-slate-800/30">
                <th className="px-5 py-2.5">Vehicle</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Bill</th><th className="px-3 py-2.5">Payment</th><th className="px-5 py-2.5 text-right">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3">
                      <button onClick={() => nav.history(j.carNo)} className="font-bold hover:text-indigo-600 whitespace-nowrap">{j.carNo}</button>{j.segment === 'Premium' && <span className="ml-1.5 text-amber-500" title="Premium">★</span>}
                      <p className="text-xs text-slate-500 whitespace-nowrap">{j.owner} · {j.model}</p>
                    </td>
                    <td className="px-3 py-3"><Badge tone={statusTone(j.status)} dot>{JOB_STATUS_LABEL[j.status] || j.status}</Badge>{j.insurance?.enabled && <Badge tone="violet" className="ml-1">Insurance</Badge>}</td>
                    <td className="px-3 py-3 text-right font-semibold num whitespace-nowrap">{inr(j.c.grand)}</td>
                    <td className="px-3 py-3"><Badge tone={payTone(j.c.payStatus)}>{j.c.payStatus}</Badge></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="soft" onClick={() => nav.openJob(j.id)}>Open</Button>
                        <Button size="icon" variant="ghost" icon={Printer} className="h-8 w-8" onClick={() => nav.print(j.id, 'invoice')} aria-label="Print invoice" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title="Pending Udhari" sub="Quick collect" icon={Wallet} right={<Badge tone="rose">{inr(k.pending)}</Badge>} />
          <div className="space-y-2 px-4 pb-4">
            {udhari.length ? udhari.map((j) => (
              <div key={j.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5 dark:border-slate-800">
                <Avatar name={j.owner} className="h-9 w-9 text-xs" tone={j.owner.length} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{j.owner}</p>
                  <p className="text-xs text-slate-500">{j.carNo}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-600 num">{inr(j.c.balance)}</p>
                  <div className="mt-1 flex justify-end gap-1">
                    {waNumber(j.mobile).length >= 11 ? <a href={waLink(j.mobile, reminderText(j))} target="_blank" rel="noopener noreferrer" className="grid h-7 w-7 place-items-center rounded-md bg-[#25D366] text-white hover:bg-[#1fb957]" title="Send WhatsApp reminder" onClick={() => { logWhatsApp(j.id, 'reminder', user.name); toast(`WhatsApp opened for ${j.owner}`, 'info') }}><MessageCircle className="h-4 w-4" /></a>
                      : <button className="rounded-md p-1 text-emerald-600" title="Copy reminder" onClick={async () => toast((await copyText(reminderText(j))) ? 'Reminder copied' : 'Copy failed', 'info')}><MessageCircle className="h-4 w-4" /></button>}
                    <Button size="sm" variant="soft" className="h-7" onClick={() => nav.pay(j.id)}>Collect</Button>
                  </div>
                </div>
              </div>
            )) : <p className="py-6 text-center text-sm text-slate-400">All payments collected 🎉</p>}
          </div>
        </Card>
      </div>

      {/* Technicians + low stock */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Technician Live Workload" icon={Users} right={<Button size="sm" variant="ghost" onClick={() => nav.go('manpower')}>Manage</Button>} />
          <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2">
            {state.techs.map((tc, i) => {
              const act = jobsWithCalc.filter((j) => j.status !== 'Delivered' && j.techIds?.includes(tc.id))
              return (
                <div key={tc.id} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <Avatar name={tc.name} className="h-10 w-10 text-sm" tone={i} />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{tc.name}</p><p className="text-xs text-slate-500">{tc.spec}</p></div>
                    <Badge tone={techTone(tc.status)} dot>{tc.status}</Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex h-1.5 flex-1 gap-1">{Array.from({ length: 4 }, (_, x) => <span key={x} className={cn('flex-1 rounded-full', x < act.length ? 'bg-indigo-500' : 'bg-slate-100 dark:bg-slate-800')} />)}</div>
                    <span className="text-xs font-semibold text-slate-500 num">{act.length} active</span>
                  </div>
                  {act.length > 0 && <p className="mt-2 truncate text-xs text-slate-500">{act.map((j) => j.carNo).join(' · ')}</p>}
                </div>
              )
            })}
          </div>
        </Card>
        <Card>
          <CardHeader title="Low Stock Alerts" icon={PackageX} right={<Badge tone={k.low.length ? 'rose' : 'emerald'}>{k.low.length}</Badge>} />
          <div className="space-y-2 px-4 pb-4">
            {k.low.length ? k.low.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl bg-rose-50/60 p-2.5 dark:bg-rose-500/5">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.name}</p><p className="text-xs text-slate-500">{p.supplier}</p></div>
                <div className="text-right">
                  <p className="text-xs num"><b className="text-rose-600">{p.stock}</b> / min {p.min}</p>
                  <button className="mt-0.5 text-xs font-bold text-indigo-600 hover:underline" onClick={() => { adjustStock(p.id, 5); toast(`+5 ${p.name} restocked`) }}>+5 Restock</button>
                </div>
              </div>
            )) : <p className="py-6 text-center text-sm text-slate-400">All parts well stocked ✓</p>}
          </div>
        </Card>
      </div>
      <p className="text-center text-[11px] text-slate-400">Sample garage data is pre-loaded so you can explore — use Backup → Reset or edit anything freely.</p>
    </div>
  )
}
