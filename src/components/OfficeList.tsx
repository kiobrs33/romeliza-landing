import type { Departamento, Oficina } from '@/payload-types'
import { buildWaLink } from '@/lib/whatsapp'

import { Icon, WhatsAppIcon } from './Icon'

const TIPO: Record<string, string> = {
  agencia: 'Agencia',
  terminal: 'Terminal / Boletería',
  principal: 'Oficina principal',
  almacen: 'Almacén de carga',
}
const SERVICIO: Record<string, string> = { pasajes: 'Pasajes', encomiendas: 'Encomiendas', carga: 'Carga' }

export function mapsLink(o: Oficina) {
  return o.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.direccion}, ${o.ciudad}, Perú`)}`
}

const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, '')}`

export function OfficeCard({ oficina }: { oficina: Oficina }) {
  return (
    <article className="panel flex flex-col p-6">
      <h3 className="text-xl leading-tight font-extrabold text-navy">{oficina.nombre}</h3>
      <p className="mt-2 self-start rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue">{TIPO[oficina.tipo] ?? oficina.tipo}</p>
      <p className="mt-3 flex gap-2 text-ink-2">
        <Icon name="pin" className="mt-1 h-4 w-4 shrink-0 text-blue" /> {oficina.direccion}, {oficina.ciudad}
      </p>
      {oficina.horario && (
        <p className="mt-1 flex gap-2 text-ink-2">
          <Icon name="clock" className="mt-1 h-4 w-4 shrink-0 text-blue" /> {oficina.horario}
        </p>
      )}
      {oficina.telefono && (
        <a href={tel(oficina.telefono)} className="mt-1 flex min-h-10 items-center gap-2 text-ink-2 underline decoration-ink/30 hover:text-navy">
          <Icon name="phone" className="h-4 w-4 shrink-0 text-blue" /> <span className="tabular-nums">{oficina.telefono}</span>
        </a>
      )}
      {!!oficina.servicios?.length && (
        <p className="mt-2 text-sm text-ink-2">{oficina.servicios.map((s) => SERVICIO[s] ?? s).join(' · ')}</p>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <a href={mapsLink(oficina)} target="_blank" rel="noopener noreferrer" className="btn-outline px-4 text-sm">
          <Icon name="pin" className="h-4 w-4" /> Cómo llegar
        </a>
        {oficina.whatsapp && (
          <a
            href={buildWaLink(oficina.whatsapp, `Hola, escribo a ${oficina.nombre}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline px-4 text-sm"
          >
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
        )}
      </div>
    </article>
  )
}

/** Agrupa oficinas por departamento conservando el orden alfabético de departamentos. */
export function groupByDepartamento(oficinas: Oficina[]) {
  const groups = new Map<string, { dep: Departamento; items: Oficina[] }>()
  for (const o of oficinas) {
    if (!o.departamento || typeof o.departamento !== 'object') continue
    const key = o.departamento.codigo
    if (!groups.has(key)) groups.set(key, { dep: o.departamento, items: [] })
    groups.get(key)!.items.push(o)
  }
  return [...groups.values()].sort((a, b) => a.dep.nombre.localeCompare(b.dep.nombre, 'es'))
}

export function countByDepartamento(oficinas: Oficina[]) {
  const counts: Record<string, number> = {}
  for (const o of oficinas) {
    if (o.departamento && typeof o.departamento === 'object') {
      counts[o.departamento.codigo] = (counts[o.departamento.codigo] ?? 0) + 1
    }
  }
  return counts
}
