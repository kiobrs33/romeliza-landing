import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { Icon } from '@/components/Icon'
import { Media } from '@/components/Media'
import { ElegirSalida, PedidoWhatsApp } from '@/components/PedidoWhatsApp'
import { getConfiguracion, getPayloadClient } from '@/lib/payload'
import { SERVICIO, salidasDeRuta } from '@/lib/rutas'

const DIA: Record<string, string> = {
  diario: 'Todos los días', lun: 'Lun', mar: 'Mar', mie: 'Mié', jue: 'Jue', vie: 'Vie', sab: 'Sáb', dom: 'Dom',
}

const getRuta = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'rutas',
    where: { and: [{ slug: { equals: slug } }, { activa: { equals: true } }] },
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'rutas', where: { activa: { equals: true } }, limit: 500, depth: 0 })
  return docs.filter((r) => r.slug).map((r) => ({ slug: r.slug as string }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const ruta = await getRuta((await params).slug)
  if (!ruta) return {}
  const precio = typeof ruta.precioDesde === 'number' ? ` desde S/ ${ruta.precioDesde}` : ''
  return {
    title: `Pasajes de ${ruta.origen} a ${ruta.destino}`,
    description: `Compra tu pasaje de bus de ${ruta.origen} a ${ruta.destino}${precio}. Horarios de salida y compra por WhatsApp.`,
    alternates: { canonical: `/rutas/${ruta.slug}` },
  }
}

export default async function RutaPage({ params }: { params: Promise<{ slug: string }> }) {
  const ruta = await getRuta((await params).slug)
  if (!ruta) notFound()
  const config = await getConfiguracion()
  const phone = ruta.whatsapp || config.whatsapp
  const horarios = ruta.horarios ?? []

  const dias = (h: (typeof horarios)[number]) => (h.dias ?? []).map((d) => DIA[d] ?? d).join(', ')
  const terminalComun = horarios.length > 0 && horarios.every((h) => h.terminal === horarios[0].terminal) ? horarios[0].terminal : null
  const diasComunes = horarios.length > 0 && horarios.every((h) => dias(h) === dias(horarios[0])) ? dias(horarios[0]) : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BusTrip',
    name: `${ruta.origen} – ${ruta.destino}`,
    departureBusStop: { '@type': 'BusStation', name: ruta.origen },
    arrivalBusStop: { '@type': 'BusStation', name: ruta.destino },
    provider: { '@type': 'Organization', name: config.razonSocial },
    ...(typeof ruta.precioDesde === 'number'
      ? { offers: { '@type': 'Offer', price: ruta.precioDesde, priceCurrency: 'PEN' } }
      : {}),
  }

  return (
    <>
      {/* Banda de la ruta: foto del destino bajo velo marino; el panel de compra montado al costado. */}
      <div className="relative isolate overflow-hidden bg-navy text-white">
        <Media media={ruta.imagen} size="hero" priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_37_89/0.95)_0%,rgb(11_37_89/0.8)_55%,rgb(11_37_89/0.55)_100%)]" />
        <div className="container-x pt-6 pb-12 sm:pt-8 lg:pb-28">
          <nav aria-label="Migas de pan" className="text-base text-white/75">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="inline-flex min-h-11 items-center underline decoration-white/40 hover:text-white">Inicio</Link> /</li>
              <li><Link href="/rutas" className="inline-flex min-h-11 items-center underline decoration-white/40 hover:text-white">Rutas</Link> /</li>
              <li aria-current="page" className="inline-flex min-h-11 items-center">{ruta.origen} – {ruta.destino}</li>
            </ol>
          </nav>
          <div className="lg:max-w-[calc(100%-26rem)]">
            <h1 className="mt-8">
              <span className="sr-only">Pasajes de {ruta.origen} a {ruta.destino}</span>
              <span aria-hidden="true" className="font-display flex flex-wrap items-center gap-x-4 gap-y-1 text-[2.75rem] sm:text-[4rem]">
                {ruta.origen}
                <Icon name="arrow" className="h-9 w-9 text-yellow sm:h-12 sm:w-12" />
                {ruta.destino}
              </span>
            </h1>
            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              {[
                ['Desde', typeof ruta.precioDesde === 'number' ? `S/ ${ruta.precioDesde}` : 'Consultar'],
                ['Duración aprox.', ruta.duracion || '—'],
                ['Salidas al día', horarios.length ? String(horarios.length) : '—'],
              ].map(([k, v], i) => (
                <div key={k} className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <dt className="text-sm text-white/75">{k}</dt>
                  <dd className={`mt-0.5 text-xl font-extrabold tabular-nums sm:text-2xl ${i === 0 ? 'text-yellow' : ''}`}>{v}</dd>
                </div>
              ))}
            </dl>
            {(terminalComun || diasComunes) && (
              <p className="mt-6 flex max-w-[52ch] gap-2 text-lg text-white/90">
                <Icon name="pin" className="mt-1 h-4 w-4 shrink-0 text-yellow" />
                <span>
                  <span className="font-bold">Embarque:</span> {[terminalComun, diasComunes?.toLowerCase()].filter(Boolean).join(', ')}.
                </span>
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container-x grid gap-12 pt-10 pb-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:pt-0">
        <div id="comprar" className="panel min-w-0 scroll-mt-24 p-5 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mt-64 lg:self-start">
          <h2 className="mb-5 text-2xl font-extrabold text-navy">Compra tu pasaje</h2>
          <PedidoWhatsApp
            origen={ruta.origen}
            destino={ruta.destino}
            phone={phone}
            salidas={salidasDeRuta(ruta)}
            tiempoRespuesta={config.tiempoRespuesta}
            horarioAtencion={config.horarioAtencion}
            escucharSalidas
          />
        </div>

        <section aria-labelledby="horarios" className="min-w-0 lg:col-start-1 lg:row-start-1 lg:pt-14">
          <h2 id="horarios" className="section-title">Horarios de salida</h2>
          {(terminalComun || diasComunes) && (
            <p className="mt-3 text-ink-2">
              {[diasComunes, terminalComun && `desde ${terminalComun}`].filter(Boolean).join(', ')}.
            </p>
          )}
          {horarios.length ? (
            // "Elegir" pasa la salida al panel de compra.
            <ul className="mt-6 grid gap-3">
              {horarios.map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white py-3 pr-3 pl-5">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="icon-dot h-11 w-11 max-sm:hidden"><Icon name="clock" className="h-5 w-5" /></span>
                    <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-4">
                      <p className="text-2xl font-extrabold whitespace-nowrap text-navy tabular-nums">{h.hora}</p>
                      <p className="text-base text-ink-2">
                        {[h.servicio ? SERVICIO[h.servicio] : null, !diasComunes && dias(h), !terminalComun && h.terminal]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>
                  <ElegirSalida hora={h.hora} className="shrink-0" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink-2">Consulta los horarios disponibles por WhatsApp.</p>
          )}
          {ruta.descripcion && <p className="mt-8 max-w-[65ch] text-lg leading-relaxed whitespace-pre-line text-ink-2">{ruta.descripcion}</p>}
        </section>

        <aside className="h-fit min-w-0 rounded-2xl bg-surface p-6 sm:p-8 lg:col-start-1 lg:row-start-2">
          <h2 className="text-2xl font-extrabold text-navy">¿Cómo comprar?</h2>
          <ol className="mt-5 grid gap-4 text-ink sm:grid-cols-2">
            {['Elige la fecha, los pasajeros y el horario.', 'Toca “Comprar por WhatsApp”: se abre el chat con tu pedido escrito.', 'Elige tu asiento y paga con Yape, Plin o transferencia.', 'Recibe tu boleto y preséntate 30 minutos antes en el terminal.'].map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-yellow text-sm font-extrabold text-navy tabular-nums">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <Link href="/oficinas" className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-bold text-blue hover:underline">
            También puedes comprar en nuestras oficinas <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  )
}
