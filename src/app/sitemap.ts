import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/lib/payload'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'rutas', where: { activa: { equals: true } }, limit: 500, depth: 0 })
  const estaticas = ['', '/rutas', '/encomiendas', '/oficinas', '/nosotros', '/preguntas-frecuentes', '/libro-de-reclamaciones', '/terminos', '/privacidad']
  return [
    ...estaticas.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...docs.map((r) => ({ url: `${SITE_URL}/rutas/${r.slug}`, lastModified: r.updatedAt, priority: 0.8 })),
  ]
}
