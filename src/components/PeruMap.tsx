'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { PERU_DEPARTAMENTOS, PERU_VIEWBOX } from './peru-departamentos'

type Props = {
  /** código ISO → número de oficinas */
  counts: Record<string, number>
  /** departamento seleccionado (resaltado) */
  selected?: string | null
  /** a dónde navegar al hacer clic; recibe el código ISO */
  basePath?: string
}


export function PeruMap({ counts, selected, basePath = '/oficinas' }: Props) {
  const router = useRouter()
  const [hover, setHover] = useState<{ code: string; name: string; x: number; y: number } | null>(null)

  const go = (code: string) => router.push(`${basePath}?dep=${code}#oficinas`, { scroll: true })

  return (
    <div className="relative mx-auto w-full max-w-md">
      <svg viewBox={PERU_VIEWBOX} className="h-auto w-full" role="group" aria-label="Mapa del Perú con departamentos donde tenemos agencias">
        {PERU_DEPARTAMENTOS.map((dep) => {
          const n = counts[dep.code] ?? 0
          const active = n > 0
          const isSel = selected === dep.code
          const label = `${dep.name}: ${active ? `${n} ${n === 1 ? 'oficina' : 'oficinas'}` : 'sin agencias'}`
          return (
            <path
              key={dep.code}
              d={dep.d}
              aria-label={label}
              role={active ? 'button' : 'img'}
              tabIndex={active ? 0 : -1}
              onClick={active ? () => go(dep.code) : undefined}
              onKeyDown={active ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go(dep.code)) : undefined}
              onMouseEnter={() => setHover({ code: dep.code, name: label, x: dep.cx, y: dep.cy })}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover({ code: dep.code, name: label, x: dep.cx, y: dep.cy })}
              onBlur={() => setHover(null)}
              className={[
                'stroke-white stroke-[1.5] transition-[fill] outline-none',
                active ? 'cursor-pointer fill-navy hover:fill-yellow! focus-visible:fill-yellow!' : 'fill-[#dbe3f0]',
                isSel ? 'fill-yellow!' : '',
              ].join(' ')}
            />
          )
        })}
        {PERU_DEPARTAMENTOS.filter((d) => (counts[d.code] ?? 0) > 0).map((d) => (
          <circle key={`dot-${d.code}`} cx={d.cx} cy={d.cy} r={4} className="pointer-events-none fill-yellow" />
        ))}
      </svg>
      {hover && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-lg bg-navy px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-white"
          style={{
            left: `${(hover.x / 600) * 100}%`,
            top: `${(hover.y / Number(PERU_VIEWBOX.split(' ')[3])) * 100}%`,
          }}
        >
          {hover.name}
        </div>
      )}
      <div className="mt-4 flex items-center justify-center gap-5 text-sm text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-navy" /> Con agencia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#dbe3f0]" /> Sin agencia
        </span>
      </div>
    </div>
  )
}
