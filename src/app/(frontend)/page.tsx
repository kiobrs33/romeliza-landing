import Link from 'next/link'

import { BuscadorPasaje } from '@/components/BuscadorPasaje'
import { FaqList } from '@/components/FaqList'
import { GuiaEncomienda } from '@/components/GuiaEncomienda'
import { Icon, WhatsAppIcon } from '@/components/Icon'
import { Media } from '@/components/Media'
import { countByDepartamento, groupByDepartamento } from '@/components/OfficeList'
import { PeruMap } from '@/components/PeruMap'
import { Reclinacion } from '@/components/Reclinacion'
import { RouteCards } from '@/components/RouteCards'
import { getConfiguracion, getOficinasConDepartamento, getPayloadClient } from '@/lib/payload'
import { ciudadesEncomienda, rutaPedido } from '@/lib/rutas'
import { buildWaLink } from '@/lib/whatsapp'

/**
 * La parte del titular que va en amarillo: lo marcado con *asteriscos* en el CMS,
 * o lo que sigue a la última coma, o la última palabra.
 */
function resaltar(titulo: string): [string, string, string] {
  const m = titulo.match(/^(.*?)\*(.+?)\*(.*)$/)
  if (m) return [m[1], m[2], m[3]]
  const coma = titulo.lastIndexOf(',')
  if (coma > 0) return [titulo.slice(0, coma + 1) + ' ', titulo.slice(coma + 1).trim(), '']
  const esp = titulo.lastIndexOf(' ')
  return esp > 0 ? [titulo.slice(0, esp + 1), titulo.slice(esp + 1), ''] : ['', titulo, '']
}

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [config, home, nosotros, oficinas, rutas, faqs] = await Promise.all([
    getConfiguracion(),
    payload.findGlobal({ slug: 'home', depth: 1 }),
    payload.findGlobal({ slug: 'nosotros', depth: 0 }),
    getOficinasConDepartamento(),
    payload.find({ collection: 'rutas', where: { activa: { equals: true } }, sort: ['-destacada', 'orden'], limit: 200, depth: 1 }),
    payload.find({ collection: 'faqs', where: { enInicio: { equals: true } }, sort: 'orden', limit: 6 }),
  ])

  const slide = home.slides?.[0]
  const [antes, clave, despues] = resaltar(slide?.titulo || 'Pasajes y encomiendas *desde Arequipa*')
  const destacadas = rutas.docs.filter((r) => r.destacada).slice(0, 6)
  const counts = countByDepartamento(oficinas)
  const grupos = groupByDepartamento(oficinas)
  const ciudades = ciudadesEncomienda(oficinas)
  const waVentas = buildWaLink(config.whatsapp, 'Hola Romeliza, quisiera información sobre pasajes.')
  // Hechos del servicio, no del canal: WhatsApp ya se explica junto al botón de compra.
  const confianza = [
    'Salidas del Terminal Terrestre de Arequipa',
    'Pagas con Yape, Plin o transferencia',
  ]

  return (
    <>
      {/* Portada: la Panamericana a todo ancho y el buscador montado sobre su borde. */}
      <section id="pasaje" className="scroll-mt-16" aria-labelledby="titulo-portada">
        <div className="relative isolate overflow-hidden bg-navy text-white">
          <Media media={slide?.imagen} size="hero" priority sizes="100vw" className="-z-20 object-cover object-[50%_88%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_37_89/0.94)_0%,rgb(11_37_89/0.78)_45%,rgb(11_37_89/0.25)_100%)] max-lg:bg-[linear-gradient(180deg,rgb(11_37_89/0.9)_0%,rgb(11_37_89/0.82)_100%)]" />
          <div className="container-x pt-10 pb-24 sm:pt-16 lg:pt-24 lg:pb-36 bajo:pt-12 bajo:pb-32">
            <h1 id="titulo-portada" className="font-display max-w-[24ch] text-[2.5rem] sm:text-[3.75rem] lg:text-[4.25rem] bajo:text-[3.5rem]">
              {antes}
              {/* Se pinta de izquierda a derecha, palabra por palabra, como la línea amarilla de la pista. */}
              {/* Si la frase amarilla cierra el titular, va en su propia línea: blanco arriba, amarillo abajo. */}
              <span className={`text-yellow ${despues ? '' : 'sm:block'}`}>
                {clave.split(' ').map((palabra, i, todas) => (
                  <span key={i}>
                    <span className="pinta" style={{ animationDelay: `${220 + i * 110}ms` }}>
                      {palabra}
                    </span>
                    {i < todas.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
              {despues}
            </h1>
            {slide?.subtitulo && <p className="mt-4 max-w-[46ch] text-lg text-white/85">{slide.subtitulo}</p>}
            <ul className="mt-5 hidden flex-wrap gap-x-6 gap-y-2 text-base text-white/90 sm:flex">
              {confianza.map((c) => (
                <li key={c} className="inline-flex items-center gap-2">
                  <Icon name="check" className="h-5 w-5 text-yellow" /> {c}
                </li>
              ))}
            </ul>
            {/* El segundo servicio tiene su propio camino desde la portada. */}
            <Link
              href="/encomiendas"
              className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-yellow sm:mt-3"
            >
              ¿Envías una encomienda? Cotiza tu envío
              <Icon name="arrow" className="h-4 w-4 text-yellow" />
            </Link>
          </div>
        </div>
        <div className="container-x relative z-10 -mt-16 lg:-mt-24">
          <BuscadorPasaje
            rutas={rutas.docs.map(rutaPedido)}
            phone={config.whatsapp}
            tiempoRespuesta={config.tiempoRespuesta}
            horarioAtencion={config.horarioAtencion}
            labelledBy="titulo-portada"
          />
        </div>
      </section>

      {!!home.beneficios?.length && (
        <section className="container-x py-20 sm:py-24" aria-labelledby="por-que">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div>
              <h2 id="por-que" className="section-title max-w-[18ch]">{home.beneficiosTitulo}</h2>
              <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
                {home.beneficios.map((b) => (
                  <li key={b.id} className="flex gap-4">
                    <span className="icon-dot h-12 w-12">
                      <Icon name={b.icono || 'star'} className="h-6 w-6" />
                    </span>
                    <span>
                      <h3 className="text-lg font-extrabold text-navy">{b.titulo}</h3>
                      {b.descripcion && <p className="mt-1 leading-relaxed text-ink-2">{b.descripcion}</p>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {home.beneficiosImagen && typeof home.beneficiosImagen === 'object' && (
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blue-50 max-lg:aspect-[16/10]">
                <Media media={home.beneficiosImagen} size="card" sizes="(min-width: 1024px) 480px, 100vw" />
              </div>
            )}
          </div>
        </section>
      )}

      {destacadas.length > 0 && (
        <section className="bg-surface py-20 sm:py-24" aria-labelledby="destinos">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 id="destinos" className="section-title">{home.rutasTitulo}</h2>
                {home.rutasSubtitulo && <p className="mt-3 text-lg text-ink-2">{home.rutasSubtitulo}</p>}
              </div>
              <Link href="/rutas" className="btn-outline self-start sm:self-auto">
                Todas las rutas <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10">
              <RouteCards rutas={destacadas} />
            </div>
          </div>
        </section>
      )}

      {!!nosotros.flota?.length && (
        <section className="container-x py-20 sm:py-24" aria-labelledby="servicios">
          <h2 id="servicios" className="section-title">Elige tu servicio</h2>
          <p className="mt-3 max-w-[56ch] text-lg text-ink-2">Cada salida indica su servicio en el horario. Pregunta por el que prefieras al pedir tu pasaje.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {nosotros.flota.map((f) => (
              <li key={f.id} className="panel flex flex-col p-6">
                <Reclinacion texto={`${f.nombre} ${f.descripcion ?? ''}`} />
                <h3 className="mt-4 text-lg font-extrabold text-navy">{f.nombre}</h3>
                {f.descripcion && <p className="mt-2 leading-relaxed text-ink-2">{f.descripcion}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-surface py-20 sm:py-24" aria-label="Encomiendas y carga">
        <div className="container-x">
          <GuiaEncomienda
            ciudades={ciudades}
            titulo={home.encomiendasTitulo || 'Envía tus encomiendas y carga'}
            texto={home.encomiendasTexto}
            phone={config.whatsapp}
            tiempoRespuesta={config.tiempoRespuesta}
            horarioAtencion={config.horarioAtencion}
          />
          <Link href="/encomiendas" className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-bold text-blue hover:underline">
            Requisitos y qué no aceptamos <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="container-x py-20 sm:py-24" aria-labelledby="mapa">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h2 id="mapa" className="section-title max-w-[18ch]">{home.mapaTitulo}</h2>
            {home.mapaSubtitulo && <p className="mt-3 max-w-[48ch] text-lg text-ink-2">{home.mapaSubtitulo}</p>}
            <ul className="mt-8 grid gap-3">
              {grupos.map(({ dep, items }) => (
                <li key={dep.id}>
                  <Link
                    href={`/oficinas?dep=${dep.codigo}#oficinas`}
                    className="group flex min-h-16 items-center gap-4 rounded-2xl border border-line bg-white px-4 py-3 transition-shadow hover:shadow-(--shadow-card)"
                  >
                    <span className="icon-dot h-11 w-11"><Icon name="pin" className="h-5 w-5" /></span>
                    <span className="flex-1">
                      <span className="block text-lg font-extrabold text-navy">{dep.nombre}</span>
                      <span className="text-sm text-ink-2">{[...new Set(items.map((o) => o.ciudad))].join(' · ')}</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap text-ink-2">
                      {items.length} {items.length === 1 ? 'oficina' : 'oficinas'}
                      <Icon name="arrow" className="h-4 w-4 text-blue transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-sm lg:max-w-md">
            <PeruMap counts={counts} />
          </div>
        </div>
      </section>

      {!!faqs.docs.length && (
        <section className="bg-surface py-20 sm:py-24" aria-labelledby="faq">
          <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <div>
              <h2 id="faq" className="section-title">{home.faqTitulo}</h2>
              <div className="mt-8 rounded-2xl bg-navy p-6 text-white">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-yellow">
                  <Icon name="headset" className="h-6 w-6" />
                </span>
                <p className="mt-4 text-lg font-extrabold">¿Tienes otra pregunta?</p>
                <p className="mt-1 text-white/80">Escríbenos y te responde una persona de nuestras agencias.</p>
                <a href={waVentas} target="_blank" rel="noopener noreferrer" className="btn-go mt-5 w-full">
                  <WhatsAppIcon className="h-5 w-5" /> Escribir por WhatsApp
                </a>
                <Link href="/preguntas-frecuentes" className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-bold text-white hover:underline">
                  Ver todas las preguntas <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <FaqList faqs={faqs.docs} />
          </div>
        </section>
      )}

      {/* Cierre: banda azul marino sobre la foto de la costa. */}
      <section className="relative isolate overflow-hidden bg-navy text-white" aria-labelledby="cta">
        <Media media={home.ctaFinalImagen} size="hero" sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy/85" />
        <div className="container-x grid items-center gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div>
            <h2 id="cta" className="font-display max-w-[18ch] text-[2.25rem] sm:text-[3rem]">{home.ctaFinalTitulo}</h2>
            {home.ctaFinalTexto && <p className="mt-3 max-w-[48ch] text-lg text-white/85">{home.ctaFinalTexto}</p>}
            {!!home.cifras?.length && (
              <dl className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
                {home.cifras.map((c) => (
                  <div key={c.id} className="flex flex-col-reverse">
                    <dt className="mt-1 text-sm text-white/80">{c.etiqueta}</dt>
                    <dd className="text-3xl font-extrabold text-yellow tabular-nums">{c.valor}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="grid gap-3">
            <Link href="/#pasaje" className="btn-go h-14 w-full text-base">
              Buscar mi pasaje <Icon name="arrow" className="h-5 w-5" />
            </Link>
            <a href={waVentas} target="_blank" rel="noopener noreferrer" className="btn h-14 w-full border-[1.5px] border-white/40 text-base text-white hover:border-white">
              <WhatsAppIcon className="h-5 w-5" /> Escribir por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
