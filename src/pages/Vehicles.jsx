import React, { useState } from 'react'
import { Search, Car, Plus } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Input, PageHeader, Empty } from '../ui'
import { inr, km, fmtDate, normCar } from '../data'

export default function Vehicles() {
  const { byCar } = useStore()
  const nav = useNav()
  const [q, setQ] = useState('')
  const t = q.trim().toLowerCase(), nq = normCar(q)
  const cars = Object.values(byCar).map((v) => ({ latest: v[0], visits: v.length, due: v.reduce((s, j) => s + j.c.balance, 0), billed: v.reduce((s, j) => s + j.c.grand, 0) }))
    .filter(({ latest: j }) => !t || (nq && normCar(j.carNo).includes(nq)) || j.owner.toLowerCase().includes(t) || `${j.make} ${j.model}`.toLowerCase().includes(t))
    .sort((a, b) => (b.latest.entryDate || '').localeCompare(a.latest.entryDate || ''))
  return (
    <div>
      <PageHeader title="Vehicles" sub="Every car that has visited National Garage — tap for full history" />
      <div className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input placeholder="Search car no, owner, model…" className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!cars.length ? <Card><Empty icon={Car} title="No vehicles found" /></Card> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cars.map(({ latest: j, visits, due, billed }) => {
            const overdue = j.status === 'Delivered' && false
            return (
              <Card key={j.id} className="cursor-pointer p-4 transition hover:border-indigo-200 hover:shadow-md dark:hover:border-indigo-500/30" onClick={() => nav.history(j.carNo)}>
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Car className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="inline-block rounded-md border-2 border-slate-800 bg-amber-50 px-1.5 text-sm font-extrabold tracking-wide text-slate-900 dark:border-slate-300">{j.carNo}</p>
                    <p className="mt-1 truncate text-sm font-semibold">{j.make} {j.model} <span className="font-normal text-slate-500">· {j.fuel}</span></p>
                    <p className="truncate text-xs text-slate-500">{j.owner} · {j.mobile}</p>
                  </div>
                  <Badge tone="indigo">{visits} visit{visits > 1 ? 's' : ''}</Badge>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <div><p className="text-slate-500">Last visit</p><p className="font-semibold">{fmtDate(j.entryDate)}</p></div>
                  <div><p className="text-slate-500">Odometer</p><p className="font-semibold num">{km(j.curKm)}</p></div>
                  <div><p className="text-slate-500">Next due</p><p className="font-semibold num">{km(j.nextKm)}</p></div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500 num">Lifetime {inr(billed)}</span>
                  {due > 0 ? <Badge tone="rose" dot>Udhari {inr(due)}</Badge> : <Badge tone="emerald" dot>No dues</Badge>}
                </div>
                <Button size="sm" variant="soft" icon={Plus} className="mt-3 w-full justify-center" onClick={(e) => { e.stopPropagation(); nav.newJob(j.carNo) }}>New visit</Button>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
