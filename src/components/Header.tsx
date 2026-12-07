import Link from 'next/link'

import type { Configuracion } from '@/payload-types'

import { DesktopNav, MobileMenu } from './HeaderNav'
import { Icon } from './Icon'
import { Media } from './Media'

export const NAV = [
  { href: '/rutas', label: 'Rutas y horarios' },
  { href: '/encomiendas', label: 'Encomiendas' },
  { href: '/oficinas', label: 'Oficinas' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/preguntas-frecuentes', label: 'Ayuda' },
]

/** Sin logo del cliente, la marca se compone en tipografía. */
export function Wordmark({ nombre, className = '' }: { nombre: string; className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 leading-none ${className}`}>
      <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-yellow text-navy">
        <Icon name="bus" className="h-6 w-6" />
      </span>
      <span className="flex flex-col">
        <span className="text-[1.45rem] font-extrabold tracking-[-0.02em]">{nombre}</span>
        <span className="mt-0.5 text-xs font-semibold opacity-75">Transportes · Arequipa</span>
      </span>
    </span>
  )
}

export function Header({ config }: { config: Configuracion }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-x flex h-18 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-11 items-center" aria-label={`${config.nombreComercial}, inicio`}>
          {config.logo && typeof config.logo === 'object' ? (
            <span className="relative block h-10 w-36">
              <Media media={config.logo} className="object-contain object-left" sizes="144px" priority />
            </span>
          ) : (
            <Wordmark nombre={config.nombreComercial} className="text-navy" />
          )}
        </Link>

        <DesktopNav items={NAV} />

        <div className="flex items-center gap-2">
          <Link href="/#pasaje" className="btn-go hidden sm:inline-flex">
            Comprar pasaje
          </Link>
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  )
}
