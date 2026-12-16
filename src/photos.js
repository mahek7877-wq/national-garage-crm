import { useEffect, useState } from 'react'

// Damage photos live in IndexedDB (they are too big for localStorage). Each is a compressed JPEG data URL.
const DB = 'national-garage-photos', STORE = 'photos'
let dbp = null
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1)
      r.onupgradeneeded = () => r.result.createObjectStore(STORE)
      r.onsuccess = () => res(r.result)
      r.onerror = () => rej(r.error)
    } catch (e) { rej(e) }
  })
  return dbp
}
const mem = new Map() // fallback + cache
async function tx(mode, fn) {
  const d = await db()
  return new Promise((res, rej) => { const t = d.transaction(STORE, mode); const req = fn(t.objectStore(STORE)); t.oncomplete = () => res(req?.result); t.onerror = () => rej(t.error) })
}
export async function putPhoto(id, dataUrl) { mem.set(id, dataUrl); try { await tx('readwrite', (s) => s.put(dataUrl, id)) } catch (e) {} }
export async function getPhoto(id) { if (mem.has(id)) return mem.get(id); try { const v = await tx('readonly', (s) => s.get(id)); if (v) mem.set(id, v); return v || null } catch (e) { return null } }
export async function delPhoto(id) { mem.delete(id); try { await tx('readwrite', (s) => s.delete(id)) } catch (e) {} }
export async function getPhotos(ids) { const out = {}; for (const id of ids) { const v = await getPhoto(id); if (v) out[id] = v } return out }

export function compressImage(file, max = 1280, quality = 0.72) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, c.width, c.height)
      // date-time stamp burned into the photo, so it holds up if the customer disputes damage later
      const stamp = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      const fs = Math.max(14, Math.round(c.width / 40))
      ctx.font = `700 ${fs}px system-ui, sans-serif`
      const text = `National Garage · ${stamp}`
      const w = ctx.measureText(text).width + fs
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(c.width - w - 8, c.height - fs * 1.8 - 8, w, fs * 1.8)
      ctx.fillStyle = '#fff'; ctx.fillText(text, c.width - w - 8 + fs / 2, c.height - 8 - fs * 0.55)
      URL.revokeObjectURL(url)
      res(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read image')) }
    img.src = url
  })
}

export function usePhoto(id) {
  const [src, setSrc] = useState(() => mem.get(id) || null)
  useEffect(() => { let on = true; if (id) getPhoto(id).then((v) => on && setSrc(v)); return () => { on = false } }, [id])
  return src
}
