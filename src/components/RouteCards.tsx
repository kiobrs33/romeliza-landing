import Link from 'next/link'

import type { Ruta } from '@/payload-types'

import { Icon } from './Icon'
import { Media } from './Media'

/** Rutas en tarjetas: foto del destino, trayecto, duración y precio desde. */
export function RouteCards({ rutas, priority = false }: { rutas: Ruta[]; priority?: boolean }) {
  if (!rutas.length) return null
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {rutas.map((r, i) => {
        const salidas = r.horarios?.length ?? 0
        return (
          <li key={r.id}>
            <Link href={`/rutas/${r.slug}`} className="panel group flex h-full flex-col overflow-hidden transition-[box-shadow,scale] duration-200 ease-out hover:shadow-[0_18px_40px_-14px_rgb(11_37_89/0.35)] active:scale-[0.99] motion-reduce:active:scale-100">
              <span className="relative block aspect-[16/10] overflow-hidden bg-blue-50">
                <Media
                  media={r.imagen}
                  size="card"
                  priority={priority && i === 0}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-[scale] duration-300 ease-out group-hover:scale-[1.03]"
                />
                {!r.imagen && <Icon name="bus" className="absolute inset-0 m-auto h-12 w-12 text-blue/40" />}
              </span>
              <span className="flex flex-1 flex-col p-5">
                <span className="flex items-center gap-2 text-xl font-extrabold text-navy">
                  {r.origen}
                  <Icon name="arrow" className="h-5 w-5 shrink-0 text-ink-2" />
                  <span className="sr-only"> a </span>
                  {r.destino}
                </span>
                <span className="mt-2 mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
                  {r.duracion && (
                    <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4" />{r.duracion}</span>
                  )}
                  {salidas > 0 && (
                    <span className="inline-flex items-center gap-1.5"><Icon name="bus" className="h-4 w-4" />{salidas} {salidas === 1 ? 'salida' : 'salidas'} al día</span>
                  )}
                </span>
                <span className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
                  <span className="text-sm text-ink-2">
                    {typeof r.precioDesde === 'number' ? (
                      <>
                        Desde <span className="block text-2xl font-extrabold text-navy tabular-nums">S/ {r.precioDesde}</span>
                      </>
                    ) : (
                      <span className="text-base font-bold text-navy">Precio a consultar</span>
                    )}
                  </span>
                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-navy/20 px-4 text-sm font-bold text-navy transition-colors group-hover:border-navy">
                    Ver horarios <Icon name="arrow" className="h-4 w-4" />
                  </span>
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
