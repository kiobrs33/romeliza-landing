import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeader } from '@/components/PageHeader'
import { RouteCards } from '@/components/RouteCards'
import { getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Rutas y horarios',
  description: 'Consulta nuestras rutas, horarios de salida y precios. Compra tu pasaje por WhatsApp.',
}

export default async function RutasPage({ searchParams }: { searchParams: Promise<{ origen?: string }> }) {
  const { origen } = await searchParams
  const payload = await getPayloadClient()
  const { docs: rutas } = await payload.find({
    collection: 'rutas',
    where: { activa: { equals: true } },
    sort: 'orden',
    limit: 200,
    depth: 1,
  })
  const origenes = [...new Set(rutas.map((r) => r.origen))].sort((a, b) => a.localeCompare(b, 'es'))
  const filtradas = origen ? rutas.filter((r) => r.origen === origen) : rutas

  return (
    <>
      <PageHeader title="Rutas y horarios" subtitle="Elige tu ruta para ver sus salidas del día y comprar tu pasaje por WhatsApp.">
        <nav aria-label="Filtrar por origen" className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm font-semibold text-white/75">Saliendo de</span>
          {[undefined, ...origenes].map((o) => {
            const active = o === origen
            return (
              <Link
                key={o ?? 'todos'}
                href={o ? `/rutas?origen=${encodeURIComponent(o)}` : '/rutas'}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-xl border-[1.5px] px-5 font-bold transition-[border-color,background-color,scale] press ${
                  active ? 'border-yellow bg-yellow text-navy' : 'border-white/35 text-white hover:border-white'
                }`}
              >
                {o ?? 'Todos'}
              </Link>
            )
          })}
        </nav>
      </PageHeader>
      <div className="container-x py-12 sm:py-16">
        {filtradas.length ? <RouteCards rutas={filtradas} priority /> : <p className="text-ink-2">No hay rutas disponibles para este origen.</p>}
      </div>
    </>
  )
}
