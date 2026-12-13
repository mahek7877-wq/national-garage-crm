import React, { useState } from 'react'
import { Wrench, Lock, User, ArrowRight, ShieldCheck, Car, ClipboardList, MessageCircle } from 'lucide-react'
import { useStore } from '../store'
import { Button, Field, Input, useUI, Avatar } from '../ui'
import { hashPass, uid, DEFAULT_LOGIN } from '../data'

export default function Login({ onLogin }) {
  const { state, saveUser } = useStore()
  const { toast } = useUI()
  const users = state.users || []
  const setup = users.length === 0
  const [f, setF] = useState({ name: '', username: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (setup) {
        if (!f.name.trim() || !f.username.trim()) return toast('Enter your name and a username', 'error')
        if (f.password.length < 4) return toast('Password must be at least 4 characters', 'error')
        if (f.password !== f.confirm) return toast('Passwords do not match', 'error')
        const salt = uid()
        const u = { id: uid(), name: f.name.trim(), username: f.username.trim().toLowerCase(), role: 'Owner / Admin', salt, passHash: await hashPass(f.password, salt), techId: '' }
        saveUser(u)
        toast(`Welcome, ${u.name.split(' ')[0]}! Owner account created`)
        onLogin(u)
      } else {
        const u = users.find((x) => x.username === f.username.trim().toLowerCase())
        const ok = u && (u.defaultPass && !u.passHash ? f.password === DEFAULT_LOGIN.password : (await hashPass(f.password, u.salt)) === u.passHash)
        if (!ok) return toast('Wrong username or password', 'error')
        if (u.disabled) return toast('This login is disabled. Ask the owner.', 'error')
        toast(`Welcome back, ${u.name.split(' ')[0]}`)
        onLogin(u)
      }
    } finally { setBusy(false) }
  }

  return (
    <div className="relative grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* brand side */}
      <div className="relative hidden overflow-hidden lg:block">
        <div className="lv-grad absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,.35),transparent_40%),radial-gradient(circle_at_80%_90%,rgba(15,23,42,.35),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/20 backdrop-blur ring-1 ring-white/40"><Wrench className="h-5 w-5" strokeWidth={2.4} /></span>
            <span className="text-lg font-extrabold tracking-tight">National Garage</span>
          </div>
          <div className="max-w-md">
            <h1 className="text-[44px] font-extrabold leading-[1.05] tracking-tight">Every car, from intake to delivery — on one screen.</h1>
            <div className="mt-8 space-y-3 text-sm text-white/90">
              {[[Car, 'Regular & Premium car job cards with damage marking'], [ClipboardList, 'Mechanic assignment, billing, udhari & stock'], [MessageCircle, 'Job card and final bill to the owner on WhatsApp']].map(([I, t]) => (
                <p key={t} className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30"><I className="h-4 w-4" /></span>{t}</p>
              ))}
            </div>
          </div>
          <p className="text-xs text-white/70">4-Wheeler Workshop CRM</p>
        </div>
      </div>

      {/* form side */}
      <div className="relative flex items-center justify-center overflow-hidden p-5 sm:p-10">
        <div className="lv-glow" />
        <div className="relative w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="lv-grad grid h-11 w-11 place-items-center rounded-2xl text-white shadow-lg shadow-pink-500/30"><Wrench className="h-5 w-5" strokeWidth={2.4} /></span>
            <span className="text-lg font-extrabold tracking-tight">National Garage</span>
          </div>
          <h2 className="text-[28px] font-extrabold tracking-tight">{setup ? <>Set up your <span className="lv-text">garage</span></> : <>Welcome <span className="lv-text">back</span></>}</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{setup ? 'Create the owner login. You can add staff logins for advisors and mechanics after this.' : 'Sign in to open job cards, billing and udhari.'}</p>

          {!setup && users.length <= 8 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {users.filter((u) => !u.disabled).map((u, i) => (
                <button key={u.id} type="button" onClick={() => setF({ ...f, username: u.username })}
                  className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold transition ${f.username === u.username ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'}`}>
                  <Avatar name={u.name} tone={i} className="h-6 w-6 text-[9px]" />{u.name.split(' ')[0]}
                </button>
              ))}
            </div>
          )}

          {!setup && users.some((u) => u.defaultPass && !u.passHash && !u.disabled) && (
            <button type="button" onClick={() => setF({ ...f, username: DEFAULT_LOGIN.username, password: DEFAULT_LOGIN.password })}
              className="mt-5 flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 px-3.5 py-2.5 text-left text-xs dark:border-indigo-500/40 dark:bg-indigo-500/10">
              <span><span className="block font-bold text-indigo-700 dark:text-indigo-300">Default login</span><span className="text-slate-600 dark:text-slate-300">Username <b className="font-mono">{DEFAULT_LOGIN.username}</b> · Password <b className="font-mono">{DEFAULT_LOGIN.password}</b></span></span>
              <span className="shrink-0 font-semibold text-indigo-600">Fill ›</span>
            </button>
          )}
          <form onSubmit={submit} className="mt-6 space-y-3.5">
            {setup && <Field label="Your full name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Anil Deshpande" autoFocus /></Field>}
            <Field label="Username">
              <div className="relative"><User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" value={f.username} autoComplete="username" autoCapitalize="none" onChange={(e) => setF({ ...f, username: e.target.value })} placeholder="e.g. anil" autoFocus={!setup} /></div>
            </Field>
            <Field label="Password">
              <div className="relative"><Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" type="password" autoComplete={setup ? 'new-password' : 'current-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
            </Field>
            {setup && <Field label="Confirm password"><Input type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>}
            <Button type="submit" variant="brand" size="lg" className="w-full justify-center" disabled={busy}>
              {setup ? 'Create owner account' : 'Sign in'}<ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-6 flex items-start gap-2 text-[11px] leading-4 text-slate-400"><ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />Logins are stored on this device only. Forgot a staff password? The owner can reset it from Staff Logins.</p>
        </div>
      </div>
    </div>
  )
}
