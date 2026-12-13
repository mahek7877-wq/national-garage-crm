import React, { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Receipt, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Pills, Segmented, PageHeader, Empty, Select, useUI, cn } from '../ui'
import { EXP_CATEGORIES, inr, fmtDate, today, parseYmd, ymd } from '../data'

const catTone = (c) => ['indigo', 'violet', 'amber', 'rose', 'blue', 'emerald', 'violet', 'slate'][EXP_CATEGORIES.indexOf(c)] || 'slate'

function inPeriod(date, period) {
  const t = today()
  if (period === 'Today') return date === t
  if (period === 'This Month') return date.slice(0, 7) === t.slice(0, 7)
  if (period === 'This Week') {
    const d = parseYmd(t); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow)
    return date >= ymd(d) && date <= t
  }
  return true
}

export default function Expenses() {
  const { state, allPayments, deleteExpense } = useStore()
  const nav = useNav()
  const { toast, confirm } = useUI()
  const [period, setPeriod] = useState('This Week')
  const [cat, setCat] = useState('All')
  const list = useMemo(() => state.expenses.filter((e) => inPeriod(e.date, period) && (cat === 'All' || e.category === cat)).sort((a, b) => b.date.localeCompare(a.date)), [state.expenses, period, cat])
  const coll = allPayments.filter((p) => inPeriod(p.date, period)).reduce((s, p) => s + Number(p.amount), 0)
  const exp = state.expenses.filter((e) => inPeriod(e.date, period)).reduce((s, e) => s + Number(e.amount), 0)
  const shown = list.reduce((s, e) => s + Number(e.amount), 0)
  const net = coll - exp
  const cashIn = allPayments.filter((p) => inPeriod(p.date, period) && p.mode === 'Cash').reduce((s, p) => s + Number(p.amount), 0)
  const cashOut = state.expenses.filter((e) => inPeriod(e.date, period) && e.mode === 'Cash').reduce((s, e) => s + Number(e.amount), 0)
  return (
    <div>
      <PageHeader title="Daily Expenses & Cashbook" sub="Garage running costs, collections and net profit" actions={<Button variant="primary" icon={Plus} onClick={() => nav.expense()}>Add Expense</Button>} />
      <div className="mb-4"><Segmented value={period} onChange={setPeriod} options={['Today', 'This Week', 'This Month', 'All Time']} /></div>
      {/* Cashbook bar */}
      <Card className="mb-5 overflow-hidden">
        <div className="grid divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-slate-800">
          <div className="p-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600"><TrendingUp className="h-4 w-4" />Total Collection</p><p className="mt-1 text-[28px] font-extrabold tracking-tight num">{inr(coll)}</p><p className="text-xs text-slate-500 num">Cash {inr(cashIn)} · Digital {inr(coll - cashIn)}</p></div>
          <div className="p-5"><p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600"><TrendingDown className="h-4 w-4" />Total Expenses</p><p className="mt-1 text-[28px] font-extrabold tracking-tight num">{inr(exp)}</p><p className="text-xs text-slate-500 num">Cash {inr(cashOut)} · Digital {inr(exp - cashOut)}</p></div>
          <div className={cn('p-5', net >= 0 ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white')}>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-white/80"><Wallet className="h-4 w-4" />Net Profit / Cash In Hand</p>
            <p className="mt-1 text-[28px] font-extrabold tracking-tight num">{net < 0 ? '−' : ''}{inr(Math.abs(net))}</p>
            <p className="text-xs text-white/80 num">Cash drawer (cash in − cash out): {inr(cashIn - cashOut)}</p>
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="sm:w-80"><Select value={cat} onChange={(e) => setCat(e.target.value)} options={['All', ...EXP_CATEGORIES].map((c) => ({ value: c, label: c === 'All' ? 'All categories' : c }))} /></div>
          <p className="text-sm text-slate-500">{list.length} entries · <b className="text-slate-800 num dark:text-slate-200">{inr(shown)}</b></p>
        </div>
        {!list.length ? <Empty icon={Receipt} title="No expenses for this period" action={<Button variant="primary" icon={Plus} onClick={() => nav.expense()}>Add Expense</Button>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50/60 text-left text-[11px] font-bold text-slate-500 dark:bg-slate-800/30">
                <th className="px-4 py-2.5">Date</th><th className="px-3 py-2.5">Description / Vendor</th><th className="px-3 py-2.5 hidden md:table-cell">Category</th><th className="px-3 py-2.5">Mode</th><th className="px-3 py-2.5 text-right">Amount</th><th className="px-4 py-2.5 text-right"> </th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {list.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">{fmtDate(e.date)}</td>
                    <td className="px-3 py-3 min-w-[180px]"><p className="font-medium">{e.desc || '—'}</p><p className="md:hidden mt-0.5"><Badge tone={catTone(e.category)}>{e.category}</Badge></p></td>
                    <td className="px-3 py-3 hidden md:table-cell"><Badge tone={catTone(e.category)}>{e.category}</Badge></td>
                    <td className="px-3 py-3 text-xs text-slate-500">{e.mode}</td>
                    <td className="px-3 py-3 text-right font-bold num text-rose-600 whitespace-nowrap">− {inr(e.amount)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" icon={Pencil} className="h-8 w-8" onClick={() => nav.expense(e)} aria-label="Edit" />
                        <Button size="icon" variant="ghost" icon={Trash2} className="h-8 w-8 hover:text-rose-600" aria-label="Delete"
                          onClick={() => confirm({ title: 'Delete expense?', message: `${e.desc || e.category} – ${inr(e.amount)}`, onYes: () => { deleteExpense(e.id); toast('Expense deleted') } })} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
