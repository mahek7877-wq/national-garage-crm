import React, { useState } from 'react'
import { Plus, Pencil, Trash2, KeyRound, ShieldCheck, UserCog } from 'lucide-react'
import { useStore } from '../store'
import { useAuth } from '../App'
import { Card, Badge, Button, Avatar, PageHeader, Modal, Field, Input, Select, Segmented, Toggle, useUI } from '../ui'
import { ROLES, hashPass, uid } from '../data'

const roleTone = (r) => ({ 'Owner / Admin': 'violet', 'Service Advisor': 'indigo', Mechanic: 'amber' }[r] || 'slate')

export function ChangePasswordModal({ onClose }) {
  const { saveUser } = useStore()
  const { user } = useAuth()
  const { toast } = useUI()
  const [f, setF] = useState({ username: user.username, password: '', confirm: '' })
  const save = async () => {
    if (f.password.length < 4) return toast('Password must be at least 4 characters', 'error')
    if (f.password !== f.confirm) return toast('Passwords do not match', 'error')
    const salt = uid()
    const { defaultPass, ...rest } = user
    saveUser({ ...rest, username: f.username.trim().toLowerCase() || user.username, salt, passHash: await hashPass(f.password, salt) })
    toast('Password changed'); onClose()
  }
  return (
    <Modal open onClose={onClose} title="Change your password" sub={user.defaultPass ? 'You are using the default password — set your own now' : user.name}
      footer={<><Button onClick={onClose}>Later</Button><Button variant="primary" onClick={save}>Save password</Button></>}>
      <Field label="Username"><Input value={f.username} autoCapitalize="none" onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
      <Field label="New password" className="mt-3"><Input type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoFocus /></Field>
      <Field label="Confirm new password" className="mt-3"><Input type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>
    </Modal>
  )
}

export default function Users() {
  const { state, deleteUser } = useStore()
  const { user } = useAuth()
  const { toast, confirm } = useUI()
  const [edit, setEdit] = useState(null)
  const users = state.users || []
  if (user.role !== 'Owner / Admin') return <Card className="p-8 text-center text-sm text-slate-500">Only the Owner / Admin can manage staff logins.</Card>
  return (
    <div>
      <PageHeader title="Staff Logins" sub="Who can sign in — the logged-in person is recorded as the inspector & creator of each job card"
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({})}>Add Login</Button>} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {users.map((u, i) => {
          const tech = state.techs.find((t) => t.id === u.techId)
          return (
            <Card key={u.id} className="p-4">
              <div className="flex items-start gap-3">
                <Avatar name={u.name} tone={i} className="h-11 w-11 text-sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{u.name} {u.id === user.id && <span className="text-xs font-semibold text-slate-400">(you)</span>}</p>
                  <p className="text-xs text-slate-500">@{u.username}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1"><Badge tone={roleTone(u.role)}>{u.role}</Badge>{u.disabled && <Badge tone="rose">Disabled</Badge>}{u.defaultPass && !u.passHash && <Badge tone="amber">Default password</Badge>}{tech && <Badge tone="slate">Technician: {tech.name}</Badge>}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" icon={Pencil} className="h-8 w-8" onClick={() => setEdit(u)} aria-label="Edit" />
                  {u.id !== user.id && <Button size="icon" variant="ghost" icon={Trash2} className="h-8 w-8 hover:text-rose-600" aria-label="Delete"
                    onClick={() => confirm({ title: 'Delete login?', message: `${u.name} will no longer be able to sign in. Job cards they made keep their name.`, onYes: () => { deleteUser(u.id); toast('Login deleted') } })} />}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-400"><ShieldCheck className="h-3.5 w-3.5" />Passwords are stored hashed on this device. This login protects the screen; it is not online account security.</p>
      {edit && <UserModal u={edit} onClose={() => setEdit(null)} />}
    </div>
  )
}

function UserModal({ u, onClose }) {
  const { state, saveUser } = useStore()
  const { user } = useAuth()
  const { toast } = useUI()
  const isNew = !u.id
  const [f, setF] = useState({ name: u.name || '', username: u.username || '', role: u.role || 'Service Advisor', techId: u.techId || '', disabled: !!u.disabled, password: '' })
  const save = async () => {
    if (!f.name.trim() || !f.username.trim()) return toast('Name and username required', 'error')
    const uname = f.username.trim().toLowerCase()
    if ((state.users || []).some((x) => x.username === uname && x.id !== u.id)) return toast('Username already taken', 'error')
    if (isNew && f.password.length < 4) return toast('Set a password (min 4 characters)', 'error')
    if (u.id === user.id && f.role !== 'Owner / Admin') return toast("You can't remove your own admin role", 'error')
    let next = { ...u, defaultPass: f.password ? false : u.defaultPass, name: f.name.trim(), username: uname, role: f.role, techId: f.role === 'Mechanic' ? f.techId : '', disabled: u.id === user.id ? false : f.disabled }
    if (f.password) { const salt = uid(); next = { ...next, salt, passHash: await hashPass(f.password, salt) } }
    saveUser(next)
    toast(isNew ? 'Login created' : f.password ? 'Login updated · password reset' : 'Login updated')
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={isNew ? 'Add Staff Login' : 'Edit Login'} icon={UserCog}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
        <Field label="Username"><Input value={f.username} autoCapitalize="none" onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
      </div>
      <Field label="Role" className="mt-3"><Segmented value={f.role} onChange={(v) => setF({ ...f, role: v })} options={ROLES} /></Field>
      {f.role === 'Mechanic' && (
        <Field label="Linked technician (Manpower)" className="mt-3" hint="Their job cards auto-assign this technician">
          <Select value={f.techId} onChange={(e) => setF({ ...f, techId: e.target.value })} options={[{ value: '', label: '— None —' }, ...state.techs.map((t) => ({ value: t.id, label: `${t.name} · ${t.spec}` }))]} />
        </Field>
      )}
      <Field label={isNew ? 'Password' : 'New password (leave blank to keep)'} className="mt-3">
        <div className="relative"><KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input type="password" autoComplete="new-password" className="pl-9" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
      </Field>
      {!isNew && u.id !== user.id && <div className="mt-4"><Toggle checked={f.disabled} onChange={(v) => setF({ ...f, disabled: v })} label="Disable this login" /></div>}
    </Modal>
  )
}
