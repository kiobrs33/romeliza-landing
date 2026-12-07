'use client'

import { useEffect, useRef, useState } from 'react'

import { Icon, WhatsAppIcon } from './Icon'

/**
 * Tras abrir WhatsApp, el botón confirma "Pedido listo en WhatsApp". WhatsApp se abre en otra
 * pestaña o en la app, así que la cuenta para volver al texto normal no corre mientras la página
 * está oculta: empieza cuando el cliente regresa, que es cuando puede verla.
 */
export function useAvisoEnvio(ms = 3000) {
  const [clave, setClave] = useState(0)
  const [activo, setActivo] = useState(false)
  const [usado, setUsado] = useState(false)
  const t = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    if (!activo) return
    const programar = () => {
      clearTimeout(t.current)
      if (document.visibilityState === 'visible') t.current = setTimeout(() => setActivo(false), ms)
    }
    programar()
    document.addEventListener('visibilitychange', programar)
    return () => {
      clearTimeout(t.current)
      document.removeEventListener('visibilitychange', programar)
    }
  }, [activo, clave, ms])

  return {
    enviado: activo,
    clave,
    usado,
    avisar() {
      setUsado(true)
      setActivo(true)
      setClave((n) => n + 1)
    },
  }
}

export function BotonEnviar({
  texto,
  aviso,
  className,
}: {
  texto: string
  aviso: ReturnType<typeof useAvisoEnvio>
  className: string
}) {
  return (
    <button type="submit" data-cta-whatsapp className={className}>
      {/* La clave cambia con el estado: el contenido entra con un fundido breve en vez de saltar (no al cargar). */}
      <span
        key={aviso.enviado ? `ok-${aviso.clave}` : 'base'}
        className={`inline-flex items-center gap-2 ${aviso.usado ? 'cambia-estado' : ''}`}
      >
        {aviso.enviado ? <Icon name="check" className="h-5 w-5" /> : <WhatsAppIcon className="h-5 w-5" />}
        {aviso.enviado ? 'Pedido listo en WhatsApp' : texto}
      </span>
      <span role="status" className="sr-only">
        {aviso.enviado ? 'Se abrió WhatsApp con tu pedido escrito. Solo falta enviarlo.' : ''}
      </span>
    </button>
  )
}
