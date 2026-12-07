'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { buildWaLink } from '@/lib/whatsapp'

import { Icon, WhatsAppIcon } from './Icon'

/**
 * Esquina inferior derecha: WhatsApp siempre a mano y "subir" cuando ya se bajó más de una pantalla.
 * Respeta la zona segura del iPhone y no se imprime.
 */
export function BotonesFlotantes({ whatsapp }: { whatsapp?: string | null }) {
  const [subir, setSubir] = useState(false)
  // Si el botón de pedido de la página ya está a la vista, el flotante sobra y lo taparía.
  const [ctaVisible, setCtaVisible] = useState(false)
  const ruta = usePathname()

  useEffect(() => {
    const ctas = document.querySelectorAll('[data-cta-whatsapp]')
    setCtaVisible(false)
    if (!ctas.length) return
    const visibles = new Set<Element>()
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target)
      setCtaVisible(visibles.size > 0)
    })
    ctas.forEach((c) => obs.observe(c))
    return () => obs.disconnect()
  }, [ruta])

  useEffect(() => {
    let cuadro = 0
    const revisar = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(() => setSubir(window.scrollY > window.innerHeight))
    }
    revisar()
    window.addEventListener('scroll', revisar, { passive: true })
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', revisar)
    }
  }, [])

  function alInicio() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    // El foco vuelve arriba: con teclado se sigue desde el inicio, no desde el pie.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex flex-col items-center gap-3 print:hidden sm:right-6 sm:bottom-6">
      <button
        type="button"
        onClick={alInicio}
        aria-label="Subir al inicio de la página"
        title="Subir al inicio"
        tabIndex={subir ? 0 : -1}
        aria-hidden={!subir}
        className={`grid size-12 place-items-center rounded-full border border-line bg-white text-navy shadow-(--shadow-card) transition-[opacity,translate,scale,border-color] duration-200 ease-out hover:border-navy/40 active:scale-[0.94] motion-reduce:transition-opacity ${
          subir ? 'pointer-events-auto opacity-100' : 'translate-y-3 scale-90 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100'
        }`}
      >
        <Icon name="arrow" className="h-5 w-5 -rotate-90" />
      </button>
      <a
        href={buildWaLink(whatsapp, 'Hola Romeliza, tengo una consulta.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp (se abre en otra pestaña)"
        title="Escríbenos por WhatsApp"
        tabIndex={ctaVisible ? -1 : 0}
        aria-hidden={ctaVisible}
        className={`grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_28px_-8px_rgb(18_140_70/0.55)] transition-[background-color,opacity,translate,scale] duration-200 ease-out hover:bg-[#1ebe5b] active:scale-[0.94] motion-reduce:transition-opacity motion-reduce:active:scale-100 ${
          ctaVisible ? 'translate-y-3 scale-90 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100' : 'pointer-events-auto opacity-100'
        }`}
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  )
}
