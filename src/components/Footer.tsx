import Link from 'next/link'

import type { Configuracion, Ruta } from '@/payload-types'
import { buildWaLink, formatPhone } from '@/lib/whatsapp'

import { NAV, Wordmark } from './Header'
import { Icon, WhatsAppIcon } from './Icon'

const REDES = [
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['tiktok', 'TikTok'],
  ['youtube', 'YouTube'],
] as const

const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, '')}`
const link = 'inline-flex min-h-11 items-center gap-2 py-1 text-white/80 hover:text-white hover:underline'
const titulo = 'text-sm font-bold text-white/60'

/** Pie azul marino: contacto, rutas, información y Libro de Reclamaciones. */
export function Footer({ config, rutas }: { config: Configuracion; rutas: Ruta[] }) {
  const year = new Date().getFullYear()
  return (
    <footer className="bg-navy text-white">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
        <div>
          <Wordmark nombre={config.nombreComercial} />
          {config.eslogan && <p className="mt-4 max-w-[32ch] text-sm text-white/75">{config.eslogan}</p>}
          <ul className="mt-5 text-base">
            {config.whatsapp && (
              <li>
                <a className={link} href={buildWaLink(config.whatsapp)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="tabular-nums">{formatPhone(config.whatsapp)}</span>
                </a>
              </li>
            )}
            {config.telefono && (
              <li>
                <a className={link} href={tel(config.telefono)}>
                  <Icon name="phone" className="h-4 w-4" />
                  <span className="tabular-nums">{config.telefono}</span>
                </a>
              </li>
            )}
            {config.email && (
              <li>
                <a className={link} href={`mailto:${config.email}`}>
                  <Icon name="mail" className="h-4 w-4" /> {config.email}
                </a>
              </li>
            )}
            {config.horarioAtencion && <li className="mt-1 text-sm text-white/70">{config.horarioAtencion}</li>}
          </ul>
        </div>

        <nav aria-labelledby="pie-rutas">
          <p id="pie-rutas" className={titulo}>Rutas principales</p>
          <ul className="mt-3 text-base">
            {rutas.slice(0, 6).map((r) => (
              <li key={r.id}>
                <Link className={link} href={`/rutas/${r.slug}`}>
                  {r.origen} → {r.destino}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pie-info">
          <p id="pie-info" className={titulo}>Información</p>
          <ul className="mt-3 text-base">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link className={link} href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li><Link className={link} href="/terminos">Términos y condiciones</Link></li>
            <li><Link className={link} href="/privacidad">Política de privacidad</Link></li>
          </ul>
        </nav>

        <div>
          <Link
            href="/libro-de-reclamaciones"
            className="flex items-center gap-3 rounded-xl bg-white py-3 pr-5 pl-3 text-navy hover:bg-blue-50"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-yellow"><Icon name="book" className="h-5 w-5" /></span>
            <span className="text-base leading-tight font-bold">Libro de Reclamaciones</span>
          </Link>
          <div className="mt-5 flex flex-wrap gap-2">
            {REDES.map(([key, label]) => {
              const url = config.redes?.[key]
              return url ? (
                <a key={key} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} de ${config.nombreComercial}`} title={label} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-yellow hover:text-navy">
                  <Icon name={key} className="h-6 w-6" />
                </a>
              ) : null
            })}
          </div>
        </div>
      </div>
      <div className="container-x">
        <div className="flex flex-col gap-1 border-t border-white/15 py-5 text-sm text-white/70 sm:flex-row sm:justify-between">
        <p>
          © {year} {config.razonSocial} · RUC <span className="tabular-nums">{config.ruc}</span>
        </p>
        {config.direccionFiscal && <p>{config.direccionFiscal}</p>}
        </div>
      </div>
    </footer>
  )
}
