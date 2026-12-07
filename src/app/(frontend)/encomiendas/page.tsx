import type { Metadata } from 'next'

import { GuiaEncomienda } from '@/components/GuiaEncomienda'
import { Icon } from '@/components/Icon'
import { Media } from '@/components/Media'
import { PageHeader } from '@/components/PageHeader'
import { getConfiguracion, getOficinasConDepartamento, getPayloadClient } from '@/lib/payload'
import { ciudadesEncomienda } from '@/lib/rutas'

export const metadata: Metadata = {
  title: 'Encomiendas y carga',
  description: 'Envío de encomiendas y carga a todas nuestras agencias. Cotiza por WhatsApp.',
}

/** "No se aceptan…" es una prohibición: va con su propio ícono, nunca con un check. */
const esProhibicion = (t: string) => /^no\s/i.test(t.trim())

export default async function EncomiendasPage() {
  const payload = await getPayloadClient()
  const [config, data, oficinas] = await Promise.all([
    getConfiguracion(),
    payload.findGlobal({ slug: 'encomiendas', depth: 1 }),
    getOficinasConDepartamento(),
  ])
  const requisitos = data.requisitos ?? []
  const necesitas = requisitos.filter((r) => !esProhibicion(r.texto))
  const prohibido = requisitos.filter((r) => esProhibicion(r.texto))

  return (
    <>
      <PageHeader title={data.titulo || 'Encomiendas y carga'} subtitle={data.introduccion}>
        {data.urlRastreo && (
          <a href={data.urlRastreo} target="_blank" rel="noopener noreferrer" className="btn-go mt-6 h-12">
            <Icon name="route" className="h-5 w-5" /> Rastrear mi encomienda
          </a>
        )}
      </PageHeader>
      <div className="container-x py-12 sm:py-16">
        <GuiaEncomienda
          ciudades={ciudadesEncomienda(oficinas)}
          titulo="Cotiza tu envío"
          phone={data.whatsappCotizacion || config.whatsapp}
          tiempoRespuesta={config.tiempoRespuesta}
          horarioAtencion={config.horarioAtencion}
        />

        {data.imagen && typeof data.imagen === 'object' && (
          <div className="relative mt-12 aspect-[21/9] overflow-hidden rounded-2xl">
            <Media media={data.imagen} size="hero" />
          </div>
        )}

        {!!data.servicios?.length && (
          <section className="mt-20" aria-labelledby="servicios">
            <h2 id="servicios" className="section-title">Qué enviamos</h2>
            <div className="mt-8 grid gap-5">
              {data.servicios.map((s) => (
                <article key={s.id} className="panel grid gap-3 p-6 md:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
                  <h3 className="text-2xl font-extrabold text-navy">{s.nombre}</h3>
                  {s.descripcion && <p className="text-lg leading-relaxed text-ink-2">{s.descripcion}</p>}
                  {!!s.caracteristicas?.length && (
                    <ul className="space-y-2">
                      {s.caracteristicas.map((c) => (
                        <li key={c.id} className="flex gap-2.5 text-ink">
                          <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-blue" /> {c.texto}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {requisitos.length > 0 && (
          <section className="mt-20 grid items-start gap-10 lg:grid-cols-2" aria-labelledby="requisitos">
            <h2 id="requisitos" className="section-title lg:col-span-2">Requisitos y recomendaciones</h2>
            {necesitas.length > 0 && (
              <div className="rounded-2xl bg-surface p-6 sm:p-8">
                <h3 className="text-xl font-extrabold text-navy">Lo que necesitas</h3>
                <ul className="mt-4 space-y-3">
                  {necesitas.map((r) => (
                    <li key={r.id} className="flex gap-2.5 text-lg text-ink">
                      <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-blue" /> {r.texto}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {prohibido.length > 0 && (
              <div className="rounded-2xl bg-[#fdf1f0] p-6 sm:p-8">
                <h3 className="text-xl font-extrabold text-alarm">No aceptamos</h3>
                <ul className="mt-4 space-y-3">
                  {prohibido.map((r) => (
                    <li key={r.id} className="flex gap-2.5 text-lg text-ink">
                      <Icon name="ban" className="mt-1 h-5 w-5 shrink-0 text-alarm" /> {r.texto}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </div>
    </>
  )
}
