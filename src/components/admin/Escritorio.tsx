import type { Payload } from 'payload'

import { ResumenReclamos } from './ResumenReclamos'

/**
 * Escritorio del panel: en vez de una tarjeta gris por colección, las tareas reales de la empresa,
 * agrupadas, con qué se edita en cada una y cuánto hay. Estilos en custom.scss (clases rm-*).
 */

// Mismo trazo que los íconos del sitio (24×24, línea 2).
const ICONOS: Record<string, string> = {
  ruta: 'M5 17V6a3 3 0 013-3h8a3 3 0 013 3v11 M5 12h14 M7 17v2 M17 17v2 M8 15h.01 M16 15h.01 M4 17h16',
  oficina: 'M12 21s-7-6.1-7-11a7 7 0 1114 0c0 4.9-7 11-7 11z M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  mapa: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z M9 4v14 M15 6v14',
  reclamo: 'M4 5a2 2 0 012-2h9l5 5v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z M14 3v5h5 M8 13h8 M8 17h5',
  inicio: 'M3 11l9-7 9 7 M5 10v10h5v-6h4v6h5V10',
  caja: 'M3 7l9-4 9 4-9 4-9-4z M3 7v10l9 4 9-4V7 M12 11v10',
  pregunta: 'M12 21a9 9 0 100-18 9 9 0 000 18z M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2 M12 17h.01',
  nosotros: 'M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1 M9.5 10a3 3 0 100-6 3 3 0 000 6z M21 19v-1a4 4 0 00-3-3.9 M15 4.1a3 3 0 010 5.8',
  ajustes: 'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  imagen: 'M4 5h16v14H4z M4 15l4-4 5 5 3-3 4 4 M15.5 9.5h.01',
  usuario: 'M20 21v-1a5 5 0 00-5-5H9a5 5 0 00-5 5v1 M12 11a4 4 0 100-8 4 4 0 000 8z',
  mas: 'M12 5v14 M5 12h14',
  flecha: 'M9 6l6 6-6 6',
}

function Ico({ n, className }: { n: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {ICONOS[n].split(' M').map((d, i) => (
        <path key={i} d={i ? `M${d}` : d} />
      ))}
    </svg>
  )
}

type Fila = {
  icono: string
  titulo: string
  texto: string
  href: string
  dato?: string
  crear?: { href: string; etiqueta: string }
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export async function Escritorio({ payload }: { payload: Payload }) {
  const contar = (collection: 'rutas' | 'oficinas' | 'faqs' | 'media' | 'users' | 'departamentos', where?: object) =>
    payload.count({ collection, where: where as never }).then((r) => r.totalDocs)

  const [rutas, activas, destacadas, oficinas, faqs, imagenes, usuarios, ofi] = await Promise.all([
    contar('rutas'),
    contar('rutas', { activa: { equals: true } }),
    contar('rutas', { destacada: { equals: true } }),
    contar('oficinas'),
    contar('faqs'),
    contar('media'),
    contar('users'),
    payload.find({ collection: 'oficinas', depth: 0, limit: 500, select: { departamento: true } }),
  ])
  const deps = new Set(ofi.docs.map((o) => String(o.departamento))).size
  const A = '/admin'

  const grupos: { titulo: string; filas: Fila[] }[] = [
    {
      titulo: 'Ventas y agencias',
      filas: [
        {
          icono: 'ruta',
          titulo: 'Rutas, horarios y precios',
          texto: 'Salidas, precio “desde”, tipo de bus y qué rutas salen en el inicio.',
          href: `${A}/collections/rutas`,
          dato: `${plural(rutas, 'ruta', 'rutas')} · ${activas} activas · ${destacadas} en el inicio`,
          crear: { href: `${A}/collections/rutas/create`, etiqueta: 'Nueva ruta' },
        },
        {
          icono: 'oficina',
          titulo: 'Oficinas y agencias',
          texto: 'Dirección, teléfono, horario y servicios. Se pintan en el mapa del Perú.',
          href: `${A}/collections/oficinas`,
          dato: `${plural(oficinas, 'oficina', 'oficinas')} en ${plural(deps, 'departamento', 'departamentos')}`,
          crear: { href: `${A}/collections/oficinas/create`, etiqueta: 'Nueva oficina' },
        },
      ],
    },
    {
      titulo: 'Contenido del sitio',
      filas: [
        { icono: 'inicio', titulo: 'Página de inicio', texto: 'Portada, cifras, beneficios y títulos de cada sección.', href: `${A}/globals/home` },
        { icono: 'caja', titulo: 'Encomiendas y carga', texto: 'Servicios, requisitos y WhatsApp para cotizar envíos.', href: `${A}/globals/encomiendas` },
        {
          icono: 'pregunta',
          titulo: 'Preguntas frecuentes',
          texto: 'Respuestas por categoría; elige cuáles se ven en el inicio.',
          href: `${A}/collections/faqs`,
          dato: plural(faqs, 'pregunta', 'preguntas'),
          crear: { href: `${A}/collections/faqs/create`, etiqueta: 'Nueva pregunta' },
        },
        { icono: 'nosotros', titulo: 'Nosotros', texto: 'Historia, misión, visión, valores, flota y galería.', href: `${A}/globals/nosotros` },
      ],
    },
    {
      titulo: 'Empresa y sistema',
      filas: [
        { icono: 'ajustes', titulo: 'Configuración general', texto: 'WhatsApp de ventas, teléfonos, RUC, colores, textos legales y SEO.', href: `${A}/globals/configuracion` },
        { icono: 'imagen', titulo: 'Imágenes', texto: 'Fotos de rutas, portada y flota.', href: `${A}/collections/media`, dato: plural(imagenes, 'imagen', 'imágenes') },
        { icono: 'usuario', titulo: 'Usuarios del panel', texto: 'Quién puede entrar a editar.', href: `${A}/collections/users`, dato: plural(usuarios, 'usuario', 'usuarios') },
        { icono: 'mapa', titulo: 'Departamentos', texto: 'Los 25 del mapa. Normalmente no se tocan.', href: `${A}/collections/departamentos` },
      ],
    },
  ]

  return (
    <div className="rm-escritorio gutter gutter--left gutter--right">
      <header className="rm-escritorio__cabecera">
        <h1>Panel de Romeliza</h1>
        <a href="/" target="_blank" rel="noopener" className="rm-enlace">
          Ver el sitio web <Ico n="flecha" className="rm-ico-s" />
        </a>
      </header>

      <ResumenReclamos payload={payload} />

      <div className="rm-grupos">
        {grupos.map((g) => (
          <section key={g.titulo} className="rm-grupo" aria-labelledby={`g-${g.titulo}`}>
            <h2 id={`g-${g.titulo}`}>{g.titulo}</h2>
            <ul>
              {g.filas.map((f) => (
                <li key={f.href} className="rm-fila">
                  <a href={f.href} className="rm-fila__enlace">
                    <span className="rm-fila__ico">
                      <Ico n={f.icono} />
                    </span>
                    <span className="rm-fila__cuerpo">
                      <span className="rm-fila__titulo">{f.titulo}</span>
                      <span className="rm-fila__texto">{f.texto}</span>
                      {f.dato && <span className="rm-fila__dato">{f.dato}</span>}
                    </span>
                    <Ico n="flecha" className="rm-fila__flecha" />
                  </a>
                  {f.crear && (
                    <a href={f.crear.href} className="rm-fila__crear" aria-label={f.crear.etiqueta} title={f.crear.etiqueta}>
                      <Ico n="mas" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
