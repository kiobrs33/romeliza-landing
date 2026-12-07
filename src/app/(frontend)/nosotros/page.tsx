import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'

import { Reclinacion } from '@/components/Reclinacion'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { getConfiguracion, getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = { title: 'Nosotros', description: 'Conoce la historia, misión y visión de Transportes Romeliza.' }

const tieneImagen = (m: unknown) => Boolean(m && typeof m === 'object')

export default async function NosotrosPage() {
  const payload = await getPayloadClient()
  const [config, data] = await Promise.all([getConfiguracion(), payload.findGlobal({ slug: 'nosotros', depth: 1 })])

  return (
    <>
      <PageHeader title={data.titulo || 'Nosotros'} subtitle={config.eslogan} />
      <div className="container-x py-12 sm:py-16">
        <div className={`grid gap-10 ${tieneImagen(data.imagen) ? 'lg:grid-cols-2' : ''}`}>
          {data.historia && <RichText data={data.historia} className="prose-cms text-lg leading-relaxed text-ink" />}
          {tieneImagen(data.imagen) && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Media media={data.imagen} size="card" priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          )}
        </div>

        {(data.mision || data.vision) && (
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            {[
              ['Misión', data.mision],
              ['Visión', data.vision],
            ].map(([titulo, texto]) =>
              texto ? (
                <div key={titulo} className="panel p-7 sm:p-9">
                  <h2 className="text-2xl font-extrabold text-navy">{titulo}</h2>
                  <p className="mt-3 text-lg leading-relaxed text-ink-2">{texto}</p>
                </div>
              ) : null,
            )}
          </div>
        )}

        {!!data.valores?.length && (
          <section className="mt-20" aria-labelledby="valores">
            <h2 id="valores" className="section-title">Nuestros valores</h2>
            <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.valores.map((v, i) => (
                <li key={v.id} className="rounded-2xl bg-surface p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-yellow font-extrabold text-navy tabular-nums" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-extrabold text-navy">{v.titulo}</h3>
                  {v.descripcion && <p className="mt-1 leading-relaxed text-ink-2">{v.descripcion}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {!!data.flota?.length && (
          <section className="mt-20" aria-labelledby="flota">
            <h2 id="flota" className="section-title">Nuestra flota</h2>
            {/* Sin fotos, cada bus se presenta como su ficha: nada de rectángulos vacíos. */}
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {data.flota.map((f) => (
                <article key={f.id} className="panel overflow-hidden">
                  {tieneImagen(f.imagen) && (
                    <div className="relative aspect-[16/10]">
                      <Media media={f.imagen} size="card" sizes="(min-width: 640px) 50vw, 100vw" />
                    </div>
                  )}
                  <div className="p-6">
                    <Reclinacion texto={`${f.nombre} ${f.descripcion ?? ''}`} />
                    <h3 className="mt-4 text-xl font-extrabold text-navy">{f.nombre}</h3>
                    {f.descripcion && <p className="mt-2 leading-relaxed text-ink-2">{f.descripcion}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {!!data.galeria?.length && (
          <section className="mt-20" aria-labelledby="galeria">
            <h2 id="galeria" className="section-title">Galería</h2>
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {data.galeria.map((img, i) => (
                <div key={typeof img === 'object' ? img.id : i} className="relative aspect-square overflow-hidden rounded-2xl">
                  <Media media={img} size="card" sizes="25vw" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
