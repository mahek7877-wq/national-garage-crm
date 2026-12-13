import React, { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Package, Boxes, AlertTriangle, IndianRupee } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Input, Pills, Stat, PageHeader, Empty, useUI, cn } from '../ui'
import { PART_CATEGORIES, inr } from '../data'

export default function Inventory() {
  const { state, adjustStock, deletePart } = useStore()
  const nav = useNav()
  const { toast, confirm } = useUI()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [lowOnly, setLowOnly] = useState(false)
  const list = useMemo(() => state.parts.filter((p) => {
    const t = q.trim().toLowerCase()
    return (cat === 'All' || p.category === cat) && (!lowOnly || p.stock <= p.min) &&
      (!t || p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t) || (p.supplier || '').toLowerCase().includes(t) || p.models.join(' ').toLowerCase().includes(t))
  }), [state.parts, q, cat, lowOnly])
  const value = state.parts.reduce((s, p) => s + p.stock * p.buy, 0)
  const units = state.parts.reduce((s, p) => s + Number(p.stock), 0)
  const low = state.parts.filter((p) => p.stock <= p.min).length

  return (
    <div>
      <PageHeader title="Inventory & Stock" sub="4-wheeler spare parts with live stock levels"
        actions={<Button variant="primary" icon={Plus} onClick={() => nav.part()}>Add Spare Part</Button>} />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total SKUs" value={state.parts.length} icon={Package} />
        <Stat label="Units in Stock" value={units.toLocaleString('en-IN')} icon={Boxes} tone="blue" />
        <Stat label="Stock Value (at cost)" value={inr(value)} icon={IndianRupee} tone="emerald" />
        <Stat label="Low Stock" value={low} icon={AlertTriangle} tone="rose" onClick={() => setLowOnly(!lowOnly)} foot={lowOnly ? 'Showing low stock only · tap to clear' : 'Tap to filter'} />
      </div>
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Search part, SKU, supplier, model…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Pills value={cat} onChange={setCat} options={['All', ...PART_CATEGORIES]} />
        </div>
        {list.length === 0 ? <Empty icon={Package} title="No parts found" sub="Try a different search or category" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-slate-50/60 text-left text-[11px] font-bold text-slate-500 dark:bg-slate-800/30">
                <th className="px-4 py-2.5">Part</th><th className="px-3 py-2.5 hidden md:table-cell">Category</th><th className="px-3 py-2.5 hidden lg:table-cell">Compatible</th>
                <th className="px-3 py-2.5 text-right">Buy / Sell</th><th className="px-3 py-2.5 text-center">Stock</th><th className="px-3 py-2.5">Status</th><th className="px-4 py-2.5 text-right">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {list.map((p) => {
                  const isLow = p.stock <= p.min
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3 min-w-[180px]"><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500"><span className="font-mono">{p.sku}</span> · {p.supplier}</p></td>
                      <td className="px-3 py-3 hidden md:table-cell text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">{p.category}</td>
                      <td className="px-3 py-3 hidden lg:table-cell"><div className="flex flex-wrap gap-1">{p.models.map((m) => <Badge key={m} tone={m === 'Universal' ? 'indigo' : 'slate'}>{m}</Badge>)}</div></td>
                      <td className="px-3 py-3 text-right num whitespace-nowrap"><p className="text-xs text-slate-500">{inr(p.buy)}</p><p className="font-bold">{inr(p.sell)}</p></td>
                      <td className="px-3 py-3">
                        <div className="mx-auto flex w-fit items-center rounded-lg border border-slate-200 dark:border-slate-700">
                          <button className="h-8 w-8 font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-l-lg disabled:opacity-30" disabled={p.stock <= 0} onClick={() => adjustStock(p.id, -1)} title="Stock Out" aria-label="Stock out">−</button>
                          <span className={cn('w-10 text-center font-bold num', isLow && 'text-rose-600')}>{p.stock}</span>
                          <button className="h-8 w-8 font-bold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-r-lg" onClick={() => adjustStock(p.id, 1)} title="Stock In" aria-label="Stock in">+</button>
                        </div>
                        <p className="mt-0.5 text-center text-[10px] text-slate-400 num">min {p.min}</p>
                      </td>
                      <td className="px-3 py-3">{p.stock === 0 ? <Badge tone="rose" dot>Out of Stock</Badge> : isLow ? <Badge tone="rose" dot>Low Stock</Badge> : <Badge tone="emerald" dot>Available</Badge>}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" icon={Pencil} className="h-8 w-8" onClick={() => nav.part(p)} aria-label="Edit" />
                          <Button size="icon" variant="ghost" icon={Trash2} className="h-8 w-8 hover:text-rose-600" aria-label="Delete"
                            onClick={() => confirm({ title: 'Delete spare part?', message: `"${p.name}" will be removed from inventory.`, onYes: () => { deletePart(p.id); toast('Part deleted') } })} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
