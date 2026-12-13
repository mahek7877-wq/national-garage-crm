import React, { useRef } from 'react'
import { DAMAGE_TYPES, FUEL_MARKS, fuelLabel } from './data'
import { cn } from './ui'

const typeColor = (t) => DAMAGE_TYPES.find((d) => d.key === t)?.color || '#E11D48'

// Top-down car outline. viewBox 200 x 400; pins stored as % of width/height.
export function CarDiagram({ damages = [], onAdd, interactive = false, className, activeId }) {
  const ref = useRef(null)
  const click = (e) => {
    if (!interactive || !onAdd) return
    const r = ref.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    onAdd({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })
  }
  const part = 'fill-white stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-500'
  const panel = cn(part, interactive && 'transition-colors hover:fill-indigo-50 dark:hover:fill-indigo-500/10')
  return (
    <svg ref={ref} viewBox="0 0 200 400" onClick={click} className={cn('w-full h-auto select-none', interactive && 'cursor-crosshair', className)} role="img" aria-label="Top view of car with damage markers">
      <defs>
        <linearGradient id="glass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c7d2fe" /><stop offset="1" stopColor="#e0e7ff" /></linearGradient>
      </defs>
      <text x="100" y="7" textAnchor="middle" className="fill-slate-400" fontSize="7" fontWeight="700" letterSpacing="1">FRONT</text>
      <text x="100" y="399" textAnchor="middle" className="fill-slate-400" fontSize="7" fontWeight="700" letterSpacing="1">REAR</text>
      <text x="9" y="204" textAnchor="middle" className="fill-slate-400" fontSize="7" fontWeight="700">L</text>
      <text x="191" y="204" textAnchor="middle" className="fill-slate-400" fontSize="7" fontWeight="700">R</text>
      {/* wheels */}
      {[[25, 78], [165, 78], [25, 290], [165, 290]].map(([x, y], i) => <rect key={i} x={x} y={y} width="11" height="46" rx="5" className="fill-slate-700 dark:fill-slate-600" />)}
      {/* mirrors */}
      <ellipse cx="27" cy="150" rx="9" ry="5" className={panel} strokeWidth="1.5" />
      <ellipse cx="173" cy="150" rx="9" ry="5" className={panel} strokeWidth="1.5" />
      {/* body */}
      <path d="M100 18 C 142 18 160 32 162 62 L 166 150 L 166 300 C 166 350 152 384 100 384 C 48 384 34 350 34 300 L 34 150 L 38 62 C 40 32 58 18 100 18 Z" className={part} strokeWidth="2" />
      {/* front bumper */}
      <path d="M52 22 Q100 8 148 22 L150 34 Q100 24 50 34 Z" className={panel} strokeWidth="1.5" />
      {/* bonnet */}
      <path d="M50 40 Q100 30 150 40 L154 116 Q100 108 46 116 Z" className={panel} strokeWidth="1.5" />
      <path d="M100 42 L100 108" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1" strokeDasharray="3 3" />
      {/* fenders */}
      <path d="M36 64 L46 64 L44 146 L35 146 Z" className={panel} strokeWidth="1.2" />
      <path d="M164 64 L154 64 L156 146 L165 146 Z" className={panel} strokeWidth="1.2" />
      <path d="M35 286 L45 286 L47 352 L38 344 Z" className={panel} strokeWidth="1.2" />
      <path d="M165 286 L155 286 L153 352 L162 344 Z" className={panel} strokeWidth="1.2" />
      {/* windshield */}
      <path d="M50 122 Q100 112 150 122 L140 162 Q100 156 60 162 Z" fill="url(#glass)" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" />
      {/* roof */}
      <rect x="60" y="166" width="80" height="110" rx="10" className={panel} strokeWidth="1.5" />
      {/* rear glass */}
      <path d="M60 280 Q100 286 140 280 L148 314 Q100 322 52 314 Z" fill="url(#glass)" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.5" />
      {/* boot */}
      <path d="M52 320 Q100 328 148 320 L146 362 Q100 370 54 362 Z" className={panel} strokeWidth="1.5" />
      {/* rear bumper */}
      <path d="M50 368 Q100 378 150 368 L148 380 Q100 392 52 380 Z" className={panel} strokeWidth="1.5" />
      {/* doors */}
      <rect x="36" y="152" width="20" height="64" rx="3" className={panel} strokeWidth="1.2" />
      <rect x="36" y="218" width="20" height="64" rx="3" className={panel} strokeWidth="1.2" />
      <rect x="144" y="152" width="20" height="64" rx="3" className={panel} strokeWidth="1.2" />
      <rect x="144" y="218" width="20" height="64" rx="3" className={panel} strokeWidth="1.2" />
      {[[50, 196], [50, 262], [150, 196], [150, 262]].map(([x, y], i) => <rect key={i} x={x - 4} y={y} width="8" height="2.5" rx="1" className="fill-slate-300 dark:fill-slate-600" />)}
      {/* lights */}
      <path d="M48 28 l12 -4 l2 6 l-12 3 Z" className="fill-amber-200 stroke-amber-400" strokeWidth=".8" />
      <path d="M152 28 l-12 -4 l-2 6 l12 3 Z" className="fill-amber-200 stroke-amber-400" strokeWidth=".8" />
      <path d="M52 368 l12 2 l-1 6 l-12 -3 Z" className="fill-rose-300 stroke-rose-400" strokeWidth=".8" />
      <path d="M148 368 l-12 2 l1 6 l12 -3 Z" className="fill-rose-300 stroke-rose-400" strokeWidth=".8" />
      {/* pins */}
      {damages.map((d, i) => {
        const cx = (d.x / 100) * 200, cy = (d.y / 100) * 400
        const c = typeColor(d.type)
        return (
          <g key={d.id} className="pointer-events-none">
            <circle cx={cx} cy={cy} r={activeId === d.id ? 13 : 10.5} fill={c} opacity=".18" />
            <circle cx={cx} cy={cy} r="8" fill={c} stroke="white" strokeWidth="2" />
            <text x={cx} y={cy + 3} textAnchor="middle" fill="white" fontSize="8.5" fontWeight="800">{i + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function DamageLegend({ damages }) {
  if (!damages?.length) return <p className="text-xs text-slate-400">No damage marked at intake.</p>
  return (
    <ol className="space-y-1">
      {damages.map((d, i) => {
        const t = DAMAGE_TYPES.find((x) => x.key === d.type)
        return (
          <li key={d.id} className="flex items-start gap-2 text-xs">
            <span className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold text-white" style={{ background: t?.color }}>{i + 1}</span>
            <span><b>{t?.label} ({d.type})</b>{d.note ? ` – ${d.note}` : ''}</span>
          </li>
        )
      })}
    </ol>
  )
}

const pt = (v, r) => [100 - r * Math.cos((Math.PI * v) / 100), 100 - r * Math.sin((Math.PI * v) / 100)]

export function FuelGauge({ value = 50, onChange, readOnly, compact }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  const [nx, ny] = pt(v, 62)
  const color = v <= 25 ? '#E11D48' : v <= 50 ? '#D97706' : '#059669'
  return (
    <div className={cn('w-full', compact ? 'max-w-[180px]' : 'max-w-[300px] mx-auto')}>
      <svg viewBox="-18 0 236 136" className="w-full h-auto">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="16" strokeLinecap="round" />
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.max(v, 0.5)} 200`} style={{ transition: 'stroke-dasharray .35s cubic-bezier(.2,.8,.2,1), stroke .3s' }} />
        {[0, 25, 50, 75, 100].map((m, i) => {
          const [x1, y1] = pt(m, 92), [x2, y2] = pt(m, 100), [tx, ty] = pt(m, 112)
          return (
            <g key={m}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2" />
              <text x={tx} y={ty + 3} textAnchor="middle" fontSize="9" fontWeight="700" className={i === 0 ? 'fill-rose-500' : 'fill-slate-400'}>{FUEL_MARKS[i]}</text>
            </g>
          )
        })}
        <line x1="100" y1="100" x2={nx} y2={ny} stroke="currentColor" className="text-slate-800 dark:text-slate-100" strokeWidth="3.5" strokeLinecap="round" style={{ transition: 'all .35s cubic-bezier(.2,.8,.2,1)' }} />
        <circle cx="100" cy="100" r="7" className="fill-slate-800 dark:fill-slate-100" />
        <text x="100" y="130" textAnchor="middle" fontSize="15" fontWeight="800" className="fill-slate-900 dark:fill-white">{fuelLabel(v)} tank</text>
      </svg>
      {!readOnly && (
        <div className="mt-2 space-y-3">
          <input type="range" min="0" max="100" step="5" value={v} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-indigo-600" aria-label="Fuel level" />
          <div className="grid grid-cols-5 gap-1.5">
            {FUEL_MARKS.map((m, i) => (
              <button key={m} type="button" onClick={() => onChange(i * 25)}
                className={cn('rounded-lg py-1.5 text-xs font-bold transition', Math.round(v / 25) === i ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300')}>
                {m}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
