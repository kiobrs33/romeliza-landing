import type { Metadata } from 'next'
import Link from 'next/link'

import { countByDepartamento, groupByDepartamento, OfficeCard } from '@/components/OfficeList'
import { PageHeader } from '@/components/PageHeader'
import { PeruMap } from '@/components/PeruMap'
import { getOficinasConDepartamento } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Oficinas y agencias',
  description: 'Encuentra nuestras agencias y terminales por departamento: dirección, horario y teléfono.',
}

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-xl border-[1.5px] px-5 font-bold transition-[border-color,background-color,scale] press ${
    active ? 'border-yellow bg-yellow text-navy' : 'border-white/35 text-white hover:border-white'
  }`

export default async function OficinasPage({ searchParams }: { searchParams: Promise<{ dep?: string }> }) {
  const { dep } = await searchParams
  const oficinas = await getOficinasConDepartamento()
  const counts = countByDepartamento(oficinas)
  const grupos = groupByDepartamento(oficinas)
  const visibles = dep ? grupos.filter((g) => g.dep.codigo === dep) : grupos

  return (
    <>
      <PageHeader title="Oficinas y agencias" subtitle="Compra tu pasaje, envía o recoge tu encomienda en cualquiera de nuestras agencias.">
        <nav aria-label="Filtrar por departamento" className="mt-8 flex flex-wrap gap-2">
          <Link href="/oficinas#oficinas" aria-current={!dep ? 'page' : undefined} className={chip(!dep)}>
            Todos
          </Link>
          {grupos.map(({ dep: d }) => (
            <Link key={d.id} href={`/oficinas?dep=${d.codigo}#oficinas`} aria-current={dep === d.codigo ? 'page' : undefined} className={chip(dep === d.codigo)}>
              {d.nombre}
            </Link>
          ))}
        </nav>
      </PageHeader>
      {/* En móvil primero la lista: el mapa va después, como apoyo. */}
      <div className="container-x grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div id="oficinas" className="scroll-mt-24">
          {visibles.map(({ dep: d, items }) => (
            <section key={d.id} className="mb-12" aria-labelledby={`dep-${d.codigo}`}>
              <h2 id={`dep-${d.codigo}`} className="text-3xl font-extrabold text-navy">{d.nombre}</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {items.map((o) => (
                  <OfficeCard key={o.id} oficina={o} />
                ))}
              </div>
            </section>
          ))}
          {!visibles.length && <p className="text-ink-2">Aún no tenemos agencias en este departamento.</p>}
        </div>
        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="mx-auto max-w-sm">
            <PeruMap counts={counts} selected={dep} />
          </div>
          <p className="mt-3 text-center text-sm text-ink-2">Toca un departamento en azul marino para ver sus oficinas.</p>
        </div>
      </div>
    </>
  )
}
