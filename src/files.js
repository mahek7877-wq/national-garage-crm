// Save a generated file: uses the Claude artifact downloads capability when present, else a normal browser download.
export async function saveFile(filename, data) {
  try {
    if (window.claude && typeof window.claude.use === 'function') {
      const dl = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 4000))])
      if (dl) {
        try { await dl.save({ filename, data }); return 'saved' } catch (e) { if (e && e.code === 'declined') return 'declined'; if (e && e.code === 'rate_limited') return 'busy' }
      }
    }
  } catch (e) {}
  try {
    const blob = data instanceof Blob ? data : new Blob([data])
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = filename
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
    return 'saved'
  } catch (e) { return 'failed' }
}

// Render a DOM element to a multi-page A4 PDF blob.
export async function elementToPdf(el) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: el.scrollWidth })
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const pw = 210, ph = 297, m = 8
  const iw = pw - m * 2
  const pxPerMm = canvas.width / iw
  const pageHpx = Math.floor((ph - m * 2) * pxPerMm)
  if (canvas.height <= pageHpx * 1.15) {
    const scale = Math.min(1, pageHpx / canvas.height)
    const w = iw * scale, h = (canvas.height / pxPerMm) * scale
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', (pw - w) / 2, m, w, h)
    return pdf.output('blob')
  }
  let y = 0, first = true
  while (y < canvas.height) {
    const h = Math.min(pageHpx, canvas.height - y)
    const part = document.createElement('canvas'); part.width = canvas.width; part.height = h
    part.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h)
    if (!first) pdf.addPage()
    pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', m, m, iw, h / pxPerMm)
    first = false; y += h
  }
  return pdf.output('blob')
}
