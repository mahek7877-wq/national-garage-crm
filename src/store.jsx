import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { loadState, saveState, seedAll, uid, calc, normCar, migrate, freshState, stashState } from './data'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const ref = useRef(state); ref.current = state
  useEffect(() => { saveState(state) }, [state])

  const set = useCallback((key, fn) => setState((s) => ({ ...s, [key]: typeof fn === 'function' ? fn(s[key]) : fn })), [])

  const actions = useMemo(() => ({
    replaceAll: (s) => setState(migrate(s)),
    clearAll: () => setState((cur) => { stashState(cur); return freshState(cur) }),
    reset: () => setState((cur) => ({ ...seedAll(), users: cur.users && cur.users.length ? cur.users : seedAll().users })),
    // parts
    savePart: (p) => set('parts', (arr) => p.id && arr.some((x) => x.id === p.id) ? arr.map((x) => x.id === p.id ? p : x) : [{ ...p, id: p.id || uid() }, ...arr]),
    deletePart: (id) => set('parts', (arr) => arr.filter((x) => x.id !== id)),
    adjustStock: (id, d) => set('parts', (arr) => arr.map((x) => x.id === id ? { ...x, stock: Math.max(0, (Number(x.stock) || 0) + d) } : x)),
    // users
    saveUser: (u) => set('users', (arr = []) => u.id && arr.some((x) => x.id === u.id) ? arr.map((x) => x.id === u.id ? u : x) : [...arr, { ...u, id: u.id || uid() }]),
    deleteUser: (id) => set('users', (arr = []) => arr.filter((x) => x.id !== id)),
    logWhatsApp: (jobId, type, by, ref) => set('jobs', (arr) => arr.map((j) => j.id === jobId ? { ...j, waLog: [...(j.waLog || []), { type, at: new Date().toISOString(), by, ...(ref ? { ref } : {}) }] } : j)),
    // techs
    saveTech: (t) => set('techs', (arr) => t.id && arr.some((x) => x.id === t.id) ? arr.map((x) => x.id === t.id ? t : x) : [...arr, { ...t, id: t.id || uid() }]),
    deleteTech: (id) => set('techs', (arr) => arr.filter((x) => x.id !== id)),
    // expenses
    saveExpense: (e) => set('expenses', (arr) => e.id && arr.some((x) => x.id === e.id) ? arr.map((x) => x.id === e.id ? e : x) : [{ ...e, id: e.id || uid() }, ...arr]),
    deleteExpense: (id) => set('expenses', (arr) => arr.filter((x) => x.id !== id)),
    // jobs
    saveJob: (job) => {
      const cur = ref.current
      const isNew = !job.id
      const j = { ...job, updatedAt: Date.now() }
      let meta = cur.meta || { nextJobNo: 1001 }
      if (isNew) { j.id = uid(); j.createdAt = Date.now() }
      if (!j.jobNo) {
        let n = meta.nextJobNo
        while (cur.jobs.some((x) => x.jobNo === 'NG-' + n)) n++
        j.jobNo = 'NG-' + n; meta = { ...meta, nextJobNo: n + 1 }
      }
      const desired = {}
      if (j.autoDeduct) (j.parts || []).forEach((p) => { if (p.partId) desired[p.partId] = (desired[p.partId] || 0) + (Number(p.qty) || 0) })
      j.deducted = desired
      setState((s) => {
        const prev = s.jobs.find((x) => x.id === j.id)
        const already = prev?.deducted || {}
        const ids = new Set([...Object.keys(desired), ...Object.keys(already)])
        const parts = s.parts.map((p) => {
          if (!ids.has(p.id)) return p
          const diff = (desired[p.id] || 0) - (already[p.id] || 0)
          return diff ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) - diff) } : p
        })
        const jobs = prev ? s.jobs.map((x) => x.id === j.id ? j : x) : [j, ...s.jobs]
        return { ...s, parts, jobs, meta }
      })
      return j
    },
    deleteJob: (id) => setState((s) => {
      const job = s.jobs.find((j) => j.id === id)
      const ded = job?.deducted || {}
      ;(job?.photos || []).forEach((ph) => import('./photos').then((m) => m.delPhoto(ph.id)))
      const parts = s.parts.map((p) => ded[p.id] ? { ...p, stock: (Number(p.stock) || 0) + ded[p.id] } : p)
      return { ...s, parts, jobs: s.jobs.filter((j) => j.id !== id) }
    }),
    updateJob: (id, fn) => set('jobs', (arr) => arr.map((j) => j.id === id ? { ...j, ...fn(j) } : j)),
    setJobStatus: (id, status) => set('jobs', (arr) => arr.map((j) => j.id === id ? { ...j, status } : j)),
    addPayment: (id, payment) => set('jobs', (arr) => arr.map((j) => j.id === id ? { ...j, payments: [...(j.payments || []), { ...payment, id: uid() }] } : j)),
  }), [set])

  // derived helpers
  const derived = useMemo(() => {
    const jobsWithCalc = state.jobs.map((j) => ({ ...j, c: calc(j) }))
    const byCar = {}
    jobsWithCalc.forEach((j) => { const k = normCar(j.carNo); (byCar[k] = byCar[k] || []).push(j) })
    Object.values(byCar).forEach((a) => a.sort((x, y) => (y.entryDate || '').localeCompare(x.entryDate || '') || (y.createdAt || 0) - (x.createdAt || 0)))
    const allPayments = jobsWithCalc.flatMap((j) => (j.payments || []).map((p) => ({ ...p, job: j })))
    return { jobsWithCalc, byCar, allPayments }
  }, [state.jobs])

  return <Ctx.Provider value={{ state, ...actions, ...derived }}>{children}</Ctx.Provider>
}
