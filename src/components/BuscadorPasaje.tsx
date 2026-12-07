'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { buildWaLink, pedidoMessage } from '@/lib/whatsapp'

import { BotonEnviar, useAvisoEnvio } from './BotonEnviar'
import { Icon } from './Icon'
import { ConfianzaWhatsApp, type SalidaOpcion } from './PedidoWhatsApp'

export type RutaPedido = {
  slug: string
  origen: string
  destino: string
  precioDesde?: number | null
  duracion?: string | null
  whatsapp?: string | null
  salidas: SalidaOpcion[]
}

type Props = {
  rutas: RutaPedido[]
  phone?: string | null
  tiempoRespuesta?: string | null
  horarioAtencion?: string | null
  labelledBy?: string
}

function hoyLima() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
}

/** Origen con más rutas: el pedido ya llega medio armado. */
function origenFrecuente(rutas: RutaPedido[]) {
  const n = new Map<string, number>()
  for (const r of rutas) n.set(r.origen, (n.get(r.origen) ?? 0) + 1)
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
}

type Campo = 'origen' | 'destino' | 'fecha'
const NOMBRE: Record<Campo, string> = { origen: 'el origen', destino: 'el destino', fecha: 'la fecha de viaje' }

/** El buscador blanco del inicio: arma el pedido completo y lo abre en WhatsApp. */
export function BuscadorPasaje({ rutas, phone, tiempoRespuesta, horarioAtencion, labelledBy }: Props) {
  const id = useId()
  const refs = {
    origen: useRef<HTMLSelectElement>(null),
    destino: useRef<HTMLSelectElement>(null),
    fecha: useRef<HTMLInputElement>(null),
  }

  const origenes = useMemo(() => [...new Set(rutas.map((r) => r.origen))].sort((a, b) => a.localeCompare(b, 'es')), [rutas])
  const [origen, setOrigen] = useState(() => origenFrecuente(rutas))
  const [destino, setDestino] = useState('')
  const [fecha, setFecha] = useState('')
  const [pasajeros, setPasajeros] = useState(1)
  const [hora, setHora] = useState('')
  const [min, setMin] = useState<string>()
  const [intentado, setIntentado] = useState(false)
  // Cada inversión gira las flechas media vuelta: muestra que origen y destino cambiaron de lugar.
  const [giro, setGiro] = useState(0)
  const aviso = useAvisoEnvio()

  useEffect(() => setMin(hoyLima()), [])

  const destinos = rutas.filter((r) => r.origen === origen)
  const ruta = destinos.find((r) => r.destino === destino)
  const salida = ruta?.salidas.find((s) => s.hora === hora)
  const pendientes = [!origen && 'origen', !ruta && 'destino', !fecha && 'fecha'].filter(Boolean) as Campo[]
  const faltan = intentado ? pendientes : []
  const err = (k: Campo) => faltan.includes(k) || undefined
  const puedeInvertir = Boolean(destino && rutas.some((r) => r.origen === destino && r.destino === origen))

  function cambiarOrigen(v: string) {
    setOrigen(v)
    if (!rutas.some((r) => r.origen === v && r.destino === destino)) setDestino('')
    setHora('')
  }

  function invertir() {
    const o = origen
    setOrigen(destino)
    setDestino(o)
    setHora('')
    setGiro((g) => g + 180)
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIntentado(true)
    if (pendientes.length) {
      refs[pendientes[0]].current?.focus()
      return
    }
    const url = buildWaLink(
      ruta!.whatsapp || phone,
      pedidoMessage({ origen, destino, fecha, pasajeros, hora: salida?.hora, servicio: salida?.servicio }),
    )
    window.open(url, '_blank', 'noopener,noreferrer')
    aviso.avisar()
  }

  const icono = 'pointer-events-none absolute top-1/2 left-3.5 hidden h-5 w-5 -translate-y-1/2 text-ink-2 lg:block'

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby={labelledBy} className="panel p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1.1fr)_6.5rem_minmax(0,1.2fr)_auto] lg:items-end">
        <div className="max-lg:col-span-2 max-lg:grid max-lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] max-lg:items-end max-lg:gap-x-2 lg:contents">
          <div>
            <label htmlFor={`${id}-origen`} className="field-label">Desde</label>
            <div className="relative">
              <Icon name="pin" className={icono} />
              <select
                ref={refs.origen}
                id={`${id}-origen`}
                value={origen}
                onChange={(e) => cambiarOrigen(e.target.value)}
                aria-invalid={err('origen')}
                className="field-input lg:pl-11"
              >
                <option value="">Origen</option>
                {origenes.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={invertir}
            disabled={!puedeInvertir}
            aria-label="Invertir origen y destino"
            title="Invertir origen y destino"
            className="icon-dot mb-0.5 h-11 w-11 transition-[background-color,color,scale] press hover:bg-blue hover:text-white disabled:pointer-events-none disabled:opacity-40"
          >
            <Icon name="swap" className="h-5 w-5 transition-[rotate] duration-300 ease-out motion-reduce:transition-none" style={{ rotate: `${giro}deg` }} />
          </button>
          <div>
            <label htmlFor={`${id}-destino`} className="field-label">Hacia</label>
            <div className="relative">
              <Icon name="pin" className={icono} />
              <select
                ref={refs.destino}
                id={`${id}-destino`}
                value={destino}
                onChange={(e) => {
                  setDestino(e.target.value)
                  setHora('')
                }}
                aria-invalid={err('destino')}
                className="field-input lg:pl-11"
              >
                <option value="">{origen ? 'Destino' : 'Elige el origen'}</option>
                {destinos.map((r) => (
                  <option key={r.slug} value={r.destino}>{r.destino}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-fecha`} className="field-label">Fecha de viaje</label>
          <input
            ref={refs.fecha}
            id={`${id}-fecha`}
            type="date"
            min={min}
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            aria-invalid={err('fecha')}
            className="field-input tabular-nums"
          />
        </div>
        <div>
          <label htmlFor={`${id}-pax`} className="field-label">Pasajeros</label>
          <select id={`${id}-pax`} value={pasajeros} onChange={(e) => setPasajeros(Number(e.target.value))} className="field-input tabular-nums">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="max-lg:col-span-2">
          <label htmlFor={`${id}-salida`} className="field-label">Salida</label>
          <select
            id={`${id}-salida`}
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            disabled={!ruta?.salidas.length}
            className="field-input"
          >
            <option value="">{ruta ? 'Cualquier horario' : 'Elige el destino'}</option>
            {ruta?.salidas.map((s) => (
              <option key={s.hora} value={s.hora}>
                {s.hora}
                {s.servicio ? ` · ${s.servicio}` : ''}
              </option>
            ))}
          </select>
        </div>
        <BotonEnviar
          texto="Pedir pasaje"
          aviso={aviso}
          className="btn-go h-12 px-5 whitespace-nowrap max-lg:col-span-2 max-lg:h-14 max-lg:text-base"
        />
      </div>

      <div className="mt-4 flex min-h-6 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line pt-4" aria-live="polite">
        {faltan.length > 0 ? (
          <p role="alert" className="flex gap-2 text-base font-semibold text-alarm">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            Falta {faltan.map((f) => NOMBRE[f]).join(', ').replace(/, ([^,]*)$/, ' y $1')}.
          </p>
        ) : ruta ? (
          <p className="text-base text-ink-2">
            {typeof ruta.precioDesde === 'number' && (
              <>
                {origen} a {destino} desde <strong className="text-lg font-extrabold text-navy tabular-nums">S/ {ruta.precioDesde}</strong>
              </>
            )}
            {ruta.duracion && <> · {ruta.duracion} de viaje</>}
            {' · '}
            <Link href={`/rutas/${ruta.slug}`} className="font-bold text-blue underline-offset-4 hover:underline">
              Ver horarios
            </Link>
          </p>
        ) : (
          <>
            <ConfianzaWhatsApp className="text-ink-2 sm:hidden" phone={phone} tiempoRespuesta={tiempoRespuesta} horarioAtencion={horarioAtencion} />
            <ConfianzaWhatsApp breve className="text-ink-2 max-sm:hidden" horarioAtencion={horarioAtencion} />
          </>
        )}
      </div>
    </form>
  )
}
