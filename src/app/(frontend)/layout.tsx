import type { Metadata } from 'next'
import { Figtree } from 'next/font/google'
import type { CSSProperties, ReactNode } from 'react'

import { BotonesFlotantes } from '@/components/BotonesFlotantes'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getConfiguracion, getPayloadClient } from '@/lib/payload'

import './styles.css'

// Una sans geométrica amable: 800 en titulares, 400 para leer.
const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export async function generateMetadata(): Promise<Metadata> {
  const config = await getConfiguracion()
  const title = config.seoTitulo || `${config.nombreComercial} | Pasajes de bus y encomiendas`
  const image = typeof config.seoImagen === 'object' && config.seoImagen?.url ? config.seoImagen.url : undefined
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${config.nombreComercial}` },
    description: config.seoDescripcion || undefined,
    openGraph: {
      type: 'website',
      locale: 'es_PE',
      siteName: config.nombreComercial,
      images: image ? [image] : undefined,
    },
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const config = await getConfiguracion()
  const payload = await getPayloadClient()
  const { docs: rutas } = await payload.find({
    collection: 'rutas',
    where: { activa: { equals: true } },
    sort: ['-destacada', 'orden'],
    limit: 6,
    depth: 0,
  })

  const style = {
    '--brand': config.colorPrimario || '#ffc629',
    '--brand-2': config.colorSecundario || '#0b2559',
  } as CSSProperties

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.razonSocial,
    alternateName: config.nombreComercial,
    taxID: config.ruc,
    url: SITE_URL,
    telephone: config.telefono || undefined,
    email: config.email || undefined,
    sameAs: Object.values(config.redes ?? {}).filter((v) => typeof v === 'string' && v.startsWith('http')),
  }

  return (
    <html lang="es-PE" className={figtree.variable}>
      <body style={style} className="flex min-h-screen flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-yellow focus:text-navy focus:px-5 focus:py-3 focus:font-bold">
          Saltar al contenido
        </a>
        <Header config={config} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer config={config} rutas={rutas} />
        <BotonesFlotantes whatsapp={config.whatsapp} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  )
}
