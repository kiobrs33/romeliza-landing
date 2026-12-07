'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { Icon } from './Icon'

export type NavItem = { href: string; label: string }

function useEsActual() {
  const pathname = usePathname()
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`)
}

export function DesktopNav({ items }: { items: NavItem[] }) {
  const esActual = useEsActual()
  return (
    <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={esActual(item.href) ? 'page' : undefined}
          className="relative inline-flex min-h-11 items-center px-3.5 text-base font-semibold text-ink transition-colors hover:text-blue aria-[current=page]:text-navy aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3.5 aria-[current=page]:after:bottom-1 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-yellow"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

/**
 * Base: <details>, que abre y cierra sin JavaScript (datos lentos, JS aún cargando).
 * Con JS: se cierra al navegar, con Esc (devolviendo el foco) y al tocar fuera.
 */
export function MobileMenu({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const esActual = useEsActual()
  const rootRef = useRef<HTMLDetailsElement>(null)

  // Navegar cierra el menú.
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector('summary')?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <details
      ref={rootRef}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="relative lg:hidden"
    >
      <summary className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-xl border border-line text-navy transition-[background-color,scale] hover:bg-surface press [&::-webkit-details-marker]:hidden">
        <Icon name={open ? 'close' : 'menu'} />
        <span className="sr-only">Menú</span>
      </summary>
      <nav
        aria-label="Menú móvil"
        className="abre-menu panel absolute right-0 mt-2 w-72 p-3"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={esActual(item.href) ? 'page' : undefined}
            // Tocar la página en la que ya estás no cambia la ruta: cerrar igual.
            onClick={() => setOpen(false)}
            className="flex min-h-12 items-center rounded-xl px-4 text-base font-semibold text-ink hover:bg-surface aria-[current=page]:bg-blue-50 aria-[current=page]:text-navy"
          >
            {item.label}
          </Link>
        ))}
        <Link href="/#pasaje" onClick={() => setOpen(false)} className="btn-go mt-2 w-full">
          Comprar pasaje
        </Link>
      </nav>
    </details>
  )
}
