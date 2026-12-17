import React from 'react'
import { Plus, Pencil, Trash2, Phone, Users, Wrench, CheckCircle2 } from 'lucide-react'
import { useStore } from '../store'
import { useNav } from '../App'
import { Card, Badge, Button, Avatar, PageHeader, Segmented, techTone, statusTone, useUI } from '../ui'
import { TECH_STATUS, JOB_STATUS_LABEL, fmtDate, inr } from '../data'

const specTone = (s) => ({ 'Engine Expert': 'indigo', 'AC & Electrical': 'blue', 'Denting & Painting': 'violet', Suspension: 'amber', 'General Service': 'emerald', Helper: 'slate' }[s] || 'slate')

export default function Manpower() {
  const { state, jobsWithCalc, saveTech, deleteTech } = useStore()
  const nav = useNav()
  const { toast, confirm } = useUI()
  return (
    <div>
      <PageHeader title="Manpower" sub={`${state.techs.length} technicians · ${state.techs.filter((t) => t.status === 'Available').length} available now`}
        actions={<Button variant="primary" icon={Plus} onClick={() => nav.tech()}>Add Staff</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {state.techs.map((t, i) => {
          const active = jobsWithCalc.filter((j) => j.status !== 'Delivered' && j.techIds?.includes(t.id))
          const done = jobsWithCalc.filter((j) => j.status === 'Delivered' && j.techIds?.includes(t.id))
          return (
            <Card key={t.id} className="flex flex-col p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between">
                <Avatar name={t.name} className="h-14 w-14 text-lg" tone={i} />
                <div className="flex gap-1">
                  <Button size="sm" variant="soft" icon={Pencil} onClick={() => nav.tech(t)}>Edit</Button>
                  <Button size="icon" variant="ghost" icon={Trash2} className="h-8 w-8 hover:text-rose-600" aria-label="Delete"
                    onClick={() => confirm({ title: 'Remove technician?', message: `${t.name} will be removed from Manpower. Existing job cards keep their history.`, onYes: () => { deleteTech(t.id); toast('Technician removed') } })} />
                </div>
              </div>
              <button onClick={() => nav.tech(t)} className="mt-3 text-left text-base font-extrabold tracking-tight hover:text-indigo-600">{t.name}</button>
              <div className="mt-1.5 flex flex-wrap gap-1.5"><Badge tone={specTone(t.spec)}>{t.spec}</Badge><Badge tone={techTone(t.status)} dot>{t.status}</Badge></div>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500 num"><Phone className="h-3.5 w-3.5" />{t.mobile || '—'}</p>
              {(t.joinDate || t.pay || (state.users || []).some((u) => u.techId === t.id)) && (
                <p className="mt-1 text-xs text-slate-500">
                  {[t.joinDate && `Joined ${fmtDate(t.joinDate)}`, t.pay && `${inr(t.pay)}/${t.payType === 'Daily' ? 'day' : 'month'}`, (state.users || []).find((u) => u.techId === t.id) && `Login @${(state.users || []).find((u) => u.techId === t.id).username}`].filter(Boolean).join(' · ')}
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-500/10">
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300"><Wrench className="h-3 w-3" />Active Jobs</p>
                  <p className="text-2xl font-extrabold num text-indigo-700 dark:text-indigo-200">{active.length}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300"><CheckCircle2 className="h-3 w-3" />Completed</p>
                  <p className="text-2xl font-extrabold num text-emerald-700 dark:text-emerald-200">{done.length}</p>
                </div>
              </div>
              {active.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {active.map((j) => (
                    <button key={j.id} onClick={() => nav.openJob(j.id)} className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 px-2.5 py-1.5 text-left text-xs hover:border-indigo-200 dark:border-slate-800">
                      <b>{j.carNo}</b><Badge tone={statusTone(j.status)}>{JOB_STATUS_LABEL[j.status] || j.status}</Badge>
                    </button>
                  ))}
                </div>
              )}
              <div className="mt-auto pt-4">
                <Segmented size="sm" value={t.status} onChange={(v) => { saveTech({ ...t, status: v }); toast(`${t.name.split(' ')[0]} marked ${v}`, 'info') }} options={TECH_STATUS} className="w-full" />
              </div>
            </Card>
          )
        })}
        <button onClick={() => nav.tech()} className="flex min-h-[240px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800">
          <Users className="h-6 w-6" /><span className="text-sm font-semibold">Add Staff</span>
        </button>
      </div>
    </div>
  )
}
