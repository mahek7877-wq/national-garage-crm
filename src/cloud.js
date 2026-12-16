// Auto cloud backup to Supabase (ng-backup edge function). The secret garage key never leaves this
// browser except to the function, which files backups under sha256(key).
import { getPhotos, putPhoto, getPhoto } from './photos'

export const CLOUD_URL = 'https://obdszqzfwndevrkmhilz.supabase.co/functions/v1/ng-backup'
const LS = 'ng-cloud'

export function loadCloud() { try { return JSON.parse(localStorage.getItem(LS) || '{}') } catch (e) { return {} } }
export function saveCloud(c) { try { localStorage.setItem(LS, JSON.stringify(c)) } catch (e) {} }

export function newKey() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const r = new Uint8Array(24); crypto.getRandomValues(r)
  const s = Array.from(r, (x) => a[x % a.length]).join('')
  return `NG-${s.slice(0, 6)}-${s.slice(6, 12)}-${s.slice(12, 18)}-${s.slice(18, 24)}`
}

async function call(body, timeout = 30000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout)
  try {
    const r = await fetch(CLOUD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal })
    const j = await r.json().catch(() => ({}))
    if (!r.ok || j.error) throw new Error(j.message || j.error || `HTTP ${r.status}`)
    return j
  } finally { clearTimeout(t) }
}

export const deviceName = () => {
  const ua = navigator.userAgent
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'Device'
  const br = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox\//.test(ua) ? 'Firefox' : 'Browser'
  return `${os} · ${br}`
}

export async function cloudSave(key, state, by) {
  const ids = state.jobs.flatMap((j) => (j.photos || []).map((p) => p.id))
  // upload photos that are not in the cloud yet
  const c = loadCloud()
  const done = new Set(c.uploaded || [])
  for (const id of ids.filter((x) => !done.has(x))) {
    const url = await getPhoto(id)
    if (!url) continue
    await call({ action: 'photo-put', key, id, dataUrl: url }, 60000)
    done.add(id); saveCloud({ ...loadCloud(), uploaded: [...done] })
  }
  return call({ action: 'save', key, data: state, by, device: deviceName(), photos: ids.length }, 60000)
}
export const cloudList = (key) => call({ action: 'list', key }).then((j) => j.backups || [])
export const cloudGet = (key, id) => call({ action: 'get', key, id }).then((j) => j.backup)

export async function cloudRestorePhotos(key, state) {
  const ids = state.jobs.flatMap((j) => (j.photos || []).map((p) => p.id))
  const have = await getPhotos(ids)
  const missing = ids.filter((id) => !have[id])
  for (let i = 0; i < missing.length; i += 10) {
    const j = await call({ action: 'photo-get', key, ids: missing.slice(i, i + 10) }, 60000)
    for (const [id, url] of Object.entries(j.photos || {})) await putPhoto(id, url)
  }
  return missing.length
}

// fast change detection without hashing megabytes
export function stamp(state) {
  const s = JSON.stringify(state)
  let h = 0; for (let i = 0; i < s.length; i += 7) h = (h * 31 + s.charCodeAt(i)) | 0
  return `${s.length}:${h}`
}
