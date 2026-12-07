'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { buildWaLink, formatPhone, pedidoMessage } from '@/lib/whatsapp'

import { BotonEnviar, useAvisoEnvio } from './BotonEnviar'
import { Icon } from './Icon'

export type SalidaOpcion = { hora: string; servicio?: string }

export type PedidoProps = {
  origen: string
  destino: string
  phone?: string | null
  salidas: SalidaOpcion[]
  tiempoRespuesta?: string | null
  horarioAtencion?: string | null
  /** Escucha el evento `romeliza:salida` para preseleccionar un horario (página de detalle). */
  escucharSalidas?: boolean
  autoFocus?: boolean
}

/** Una fila de horarios pide preseleccionar una salida. */
export const SALIDA_EVENT = 'romeliza:salida'
/** El formulario avisa qué salida quedó elegida, para marcar la fila. */
export const SALIDA_ELEGIDA_EVENT = 'romeliza:salida-elegida'

/** Fecha de hoy en Lima, en formato YYYY-MM-DD. */
function hoyLima() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
}

export function PedidoWhatsApp({
  origen,
  destino,
  phone,
  salidas,
  tiempoRespuesta,
  horarioAtencion,
  escucharSalidas,
  autoFocus,
}: PedidoProps) {
  const id = useId()
  const fechaRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [min, setMin] = useState<string>()
  const [fecha, setFecha] = useState('')
  const [pasajeros, setPasajeros] = useState(1)
  const [salida, setSalida] = useState('')
  const [error, setError] = useState('')
  // Confirmación visible cuando la salida llegó desde una fila de la tabla.
  const [desdeFila, setDesdeFila] = useState(false)
  const aviso = useAvisoEnvio()

  useEffect(() => setMin(hoyLima()), [])
  useEffect(() => {
    if (autoFocus) fechaRef.current?.focus()
  }, [autoFocus])
  useEffect(() => {
    if (!escucharSalidas) return
    const onSalida = (e: Event) => {
      const hora = (e as CustomEvent<string>).detail
      setSalida(hora)
      setDesdeFila(true)
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      formRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
      fechaRef.current?.focus({ preventScroll: true })
    }
    window.addEventListener(SALIDA_EVENT, onSalida)
    return () => window.removeEventListener(SALIDA_EVENT, onSalida)
  }, [escucharSalidas])

  // Avisar a las filas qué salida está elegida (también cuando se cambia desde el selector).
  useEffect(() => {
    if (escucharSalidas) window.dispatchEvent(new CustomEvent(SALIDA_ELEGIDA_EVENT, { detail: salida }))
  }, [salida, escucharSalidas])

  const elegida = salidas.find((s) => s.hora === salida)

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!fecha) {
      setError('Elige la fecha de viaje')
      fechaRef.current?.focus()
      return
    }
    setError('')
    const url = buildWaLink(
      phone,
      pedidoMessage({ origen, destino, fecha, pasajeros, hora: elegida?.hora, servicio: elegida?.servicio }),
    )
    window.open(url, '_blank', 'noopener,noreferrer')
    aviso.avisar()
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid scroll-mt-24 gap-5 text-left text-ink">
      <p aria-live="polite" className={desdeFila && elegida ? '' : 'sr-only'}>
        {desdeFila && elegida && (
          // Con clave por hora: cada salida elegida en la tabla vuelve a entrar y se nota el cambio.
          <span key={elegida.hora} className="rise-in flex gap-2 rounded-xl bg-blue-50 p-3 text-base text-navy">
            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-blue" />
            <span>
              Elegiste la salida de las <strong className="whitespace-nowrap tabular-nums">{elegida.hora}</strong>
              {elegida.servicio ? `, ${elegida.servicio}` : ''}. Ahora elige la fecha de viaje.
            </span>
          </span>
        )}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
        <div>
          <label htmlFor={`${id}-fecha`} className="field-label">
            Fecha de viaje
          </label>
          <input
            ref={fechaRef}
            id={`${id}-fecha`}
            type="date"
            required
            min={min}
            value={fecha}
            onChange={(e) => {
              setFecha(e.target.value)
              if (e.target.value) setError('')
            }}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="field-input"
          />
        </div>
        <div>
          <label htmlFor={`${id}-pax`} className="field-label">
            Pasajeros
          </label>
          <select
            id={`${id}-pax`}
            value={pasajeros}
            onChange={(e) => setPasajeros(Number(e.target.value))}
            className="field-input"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>
      {salidas.length > 0 && (
        <div>
          <label htmlFor={`${id}-salida`} className="field-label">
            Horario
          </label>
          <select
            id={`${id}-salida`}
            value={salida}
            onChange={(e) => {
              setSalida(e.target.value)
              setDesdeFila(false)
            }}
            className="field-input"
          >
            <option value="">Cualquier horario</option>
            {salidas.map((s) => (
              <option key={s.hora} value={s.hora}>
                {s.hora}
                {s.servicio ? ` · ${s.servicio}` : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-base font-semibold text-alarm">
          {error}
        </p>
      )}
      <BotonEnviar texto="Comprar por WhatsApp" aviso={aviso} className="btn-go h-14 w-full text-base" />
      <ConfianzaWhatsApp phone={phone} tiempoRespuesta={tiempoRespuesta} horarioAtencion={horarioAtencion} />
    </form>
  )
}

/** Lo que pasa al tocar el botón, dicho antes de tocarlo. */
export function ConfianzaWhatsApp({
  phone,
  tiempoRespuesta,
  horarioAtencion,
  className = 'text-ink-2',
  breve = false,
}: {
  phone?: string | null
  tiempoRespuesta?: string | null
  horarioAtencion?: string | null
  className?: string
  /** Solo el aviso y el horario: el resto ya se ve cerca (portada en pantallas anchas). */
  breve?: boolean
}) {
  if (breve) return <p className={`text-sm leading-relaxed ${className}`}>Se abrirá WhatsApp con tu pedido listo.{horarioAtencion ? ` Atendemos ${horarioAtencion.replace(/\.$/, '')}.` : ''}</p>
  // Sin punto final duplicado cuando el horario termina en "p. m."
  const partes = [tiempoRespuesta, horarioAtencion].filter(Boolean).join(' · ').replace(/\.$/, '')
  return (
    <p className={`text-sm leading-relaxed ${className}`}>
      Se abrirá WhatsApp con tu pedido listo. {partes && <>{partes}. </>}Pagas con Yape, Plin o transferencia.{' '}
      {phone && (
        <>
          Número oficial: <span className="font-bold whitespace-nowrap text-navy tabular-nums">{formatPhone(phone)}</span>
        </>
      )}
    </p>
  )
}

/** Botón de una fila de horarios: elige esa salida en el formulario de compra; no compra todavía. */
export function ElegirSalida({ hora, className = '' }: { hora: string; className?: string }) {
  const [elegida, setElegida] = useState(false)
  useEffect(() => {
    const on = (e: Event) => setElegida((e as CustomEvent<string>).detail === hora)
    window.addEventListener(SALIDA_ELEGIDA_EVENT, on)
    return () => window.removeEventListener(SALIDA_ELEGIDA_EVENT, on)
  }, [hora])
  return (
    <button
      type="button"
      aria-pressed={elegida}
      aria-label={`Elegir salida de las ${hora}`}
      onClick={() => window.dispatchEvent(new CustomEvent(SALIDA_EVENT, { detail: hora }))}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-bold whitespace-nowrap transition-[color,background-color,border-color,scale] press ${
        elegida ? 'bg-navy text-white' : 'border border-navy/25 bg-white text-navy hover:border-navy'
      } ${className}`}
    >
      {elegida && <Icon name="check" className="h-4 w-4" />}
      {elegida ? 'Elegida' : 'Elegir'}
      {!elegida && <Icon name="arrow" className="h-4 w-4" />}
    </button>
  )
}
