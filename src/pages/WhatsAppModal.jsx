import React, { useState } from 'react'
import { MessageCircle, Copy, Phone, CheckCircle2, Info } from 'lucide-react'
import { useStore } from '../store'
import { useAuth } from '../App'
import { Modal, Button, Textarea, Badge, useUI, SegmentBadge } from '../ui'
import { createdMessage, finalMessage, quoteMessage, extraMessage, waLink, waNumber, copyText, fmtDate } from '../data'
import { PdfButton } from './PrintView'

const META = {
  created: { title: 'Send Job Card on WhatsApp', sub: 'Job card created — let the car owner know their car is in', pdf: 'jobcard', pdfLabel: 'Job Card PDF' },
  quote: { title: 'Send Quotation for Approval', sub: 'Customer replies YES on WhatsApp — then mark it Approved in the job card', pdf: 'quote', pdfLabel: 'Quotation PDF' },
  extra: { title: 'Ask Approval for Extra Work', sub: 'Work will be added to the bill only after the customer approves', pdf: null },
  final: { title: 'Send Final Bill on WhatsApp', sub: 'Final bill submitted — share it with the car owner', pdf: 'invoice', pdfLabel: 'Final Bill PDF' },
}
export default function WhatsAppModal({ jobId, kind = 'created', refId, onClose }) {
  const { state, logWhatsApp } = useStore()
  const { user } = useAuth()
  const { toast } = useUI()
  const job = state.jobs.find((j) => j.id === jobId)
  const extra = job && refId ? (job.extraWork || []).find((x) => x.id === refId) : null
  const [text, setText] = useState(() => !job ? '' : kind === 'final' ? finalMessage(job) : kind === 'quote' ? quoteMessage(job) : kind === 'extra' && extra ? extraMessage(job, extra) : createdMessage(job, state.techs))
  const meta = META[kind] || META.created
  if (!job) return null
  const num = waNumber(job.mobile)
  const valid = num.length >= 11
  const sent = (job.waLog || []).filter((l) => l.type === kind && (!refId || l.ref === refId))
  const isFinal = kind === 'final'
  return (
    <Modal open onClose={onClose} width="max-w-xl"
      title={meta.title}
      sub={meta.sub}
      footer={<><Button onClick={onClose}>{sent.length ? 'Done' : 'Skip for now'}</Button></>}>
      <div className="mb-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/5">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#25D366] text-white"><MessageCircle className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-bold">{job.owner}<SegmentBadge segment={job.segment} /></p>
          <p className="flex items-center gap-1 text-xs text-slate-500"><Phone className="h-3 w-3" />+{num || '—'} · {job.carNo} · {job.jobNo}</p>
        </div>
        {sent.length > 0 && <Badge tone="emerald"><CheckCircle2 className="h-3 w-3" />Opened {sent.length}×</Badge>}
      </div>
      <Textarea rows={11} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-[12.5px] leading-5" />
      <div className="mt-3 flex flex-wrap gap-2">
        {valid ? (
          <a href={waLink(job.mobile, text)} target="_blank" rel="noopener noreferrer"
            onClick={() => { logWhatsApp(job.id, kind, user.name, refId); toast('WhatsApp opened — tap Send there', 'info') }}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#1fb957] bg-[#25D366] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1fb957]">
            <MessageCircle className="h-4 w-4" />Open WhatsApp & Send
          </a>
        ) : <Badge tone="rose">Add a 10-digit mobile number to this job card to send</Badge>}
        <Button icon={Copy} onClick={async () => toast((await copyText(text)) ? 'Message copied' : 'Copy failed', 'info')}>Copy message</Button>
        {meta.pdf && <PdfButton job={job} kind={meta.pdf} label={meta.pdfLabel} />}
      </div>
      {sent.length > 0 && <p className="mt-3 text-[11px] text-slate-500">Last opened {fmtDate(sent[sent.length - 1].at.slice(0, 10))} by {sent[sent.length - 1].by}</p>}
      <p className="mt-3 flex items-start gap-2 text-[11px] leading-4 text-slate-400"><Info className="mt-px h-3.5 w-3.5 shrink-0" />WhatsApp opens with this message ready for the owner's number — tap Send. To attach the PDF, download it here and attach it in the same chat.</p>
    </Modal>
  )
}
