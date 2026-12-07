'use client'

import { useId, useRef, useState } from 'react'

import { buildWaLink } from '@/lib/whatsapp'

import { BotonEnviar, useAvisoEnvio } from './BotonEnviar'
import { Icon } from './Icon'
import { ConfianzaWhatsApp } from './PedidoWhatsApp'

const CONTENIDOS = ['Sobre o documentos', 'Paquete', 'Carga'] as const

type Props = {
  ciudades: string[]
  titulo: string
  texto?: string | null
  phone?: string | null
  tiempoRespuesta?: string | null
  horarioAtencion?: string | null
}

/**
 * Cotizador de encomiendas: desde, para, contenido y peso; la cotización sale a WhatsApp ya escrita.
 */
export function GuiaEncomienda({ ciudades, titulo, texto, phone, tiempoRespuesta, horarioAtencion }: Props) {
  const id = useId()
  const origenRef = useRef<HTMLSelectElement>(null)
  const destinoRef = useRef<HTMLSelectElement>(null)
  const [origen, setOrigen] = useState('')
  const [destino, setDestino] = useState('')
  const [contenido, setContenido] = useState<(typeof CONTENIDOS)[number]>('Paquete')
  const [peso, setPeso] = useState('')
  const [intentado, setIntentado] = useState(false)
  const aviso = useAvisoEnvio()

  const faltan = intentado ? [!origen && 'la ciudad desde donde envías', !destino && 'la ciudad de destino'].filter(Boolean) : []

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIntentado(true)
    if (!origen) return origenRef.current?.focus()
    if (!destino) return destinoRef.current?.focus()
    const kg = peso.trim().replace(',', '.')
    const msg = `Hola Romeliza, quiero cotizar un envío. Contenido: ${contenido.toLowerCase()}. De ${origen} a ${destino}.${kg ? ` Peso aprox.: ${kg} kg.` : ''}`
    window.open(buildWaLink(phone, msg), '_blank', 'noopener,noreferrer')
    aviso.avisar()
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={`${id}-titulo`}
      className="panel grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-end"
    >
      <div className="min-w-0">
        <h2 id={`${id}-titulo`} className="section-title">
          {titulo}
        </h2>
        {texto && <p className="mt-3 max-w-[56ch] text-lg text-ink-2">{texto}</p>}

        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4">
          <div>
            <label htmlFor={`${id}-origen`} className="field-label">Envías desde</label>
            <select
              ref={origenRef}
              id={`${id}-origen`}
              value={origen}
              onChange={(e) => {
                setOrigen(e.target.value)
                if (e.target.value === destino) setDestino('')
              }}
              aria-invalid={(intentado && !origen) || undefined}
              className="field-input"
            >
              <option value="">Ciudad</option>
              {ciudades.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-destino`} className="field-label">Para</label>
            <select
              ref={destinoRef}
              id={`${id}-destino`}
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              aria-invalid={(intentado && !destino) || undefined}
              className="field-input"
            >
              <option value="">Ciudad</option>
              {ciudades.filter((c) => c !== origen).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-contenido`} className="field-label">Contenido</label>
            <select
              id={`${id}-contenido`}
              value={contenido}
              onChange={(e) => setContenido(e.target.value as (typeof CONTENIDOS)[number])}
              className="field-input"
            >
              {CONTENIDOS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-peso`} className="field-label">Peso (kg)</label>
            <input
              id={`${id}-peso`}
              value={peso}
              onChange={(e) => setPeso(e.target.value.replace(/[^\d.,]/g, '').slice(0, 6))}
              inputMode="decimal"
              placeholder="Opcional"
              className="field-input tabular-nums placeholder:text-ink-2"
            />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-base text-ink-2">
          Te respondemos por WhatsApp con el precio y la agencia donde dejarlo. Llega el mismo día o al día siguiente.
        </p>
        {faltan.length > 0 && (
          <p role="alert" className="flex gap-2 text-base font-semibold text-alarm">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            Elige {faltan.join(' y ')}.
          </p>
        )}
        <BotonEnviar texto="Cotizar por WhatsApp" aviso={aviso} className="btn-go h-14 w-full text-base" />
        <ConfianzaWhatsApp className="text-ink-2" phone={phone} tiempoRespuesta={tiempoRespuesta} horarioAtencion={horarioAtencion} />
      </div>
    </form>
  )
}
