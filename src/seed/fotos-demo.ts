/**
 * Carga las fotos de demostración (src/seed/fotos, ver CREDITOS.md) en el CMS y las asigna
 * a la portada, a cada ruta por su destino y a Nosotros. Se puede volver a correr: no duplica.
 *   pnpm payload run src/seed/fotos-demo.ts
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@payload-config'
import { getPayload } from 'payload'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fotos')

const FOTOS = {
  panamericana: 'La Panamericana Sur cruzando el desierto cerca de Nasca',
  nasca: 'Vista aérea de las líneas de Nasca junto a la Panamericana Sur',
  lima: 'Acantilados de la Costa Verde en Miraflores, Lima',
  cusco: 'Catedral del Cusco en la Plaza de Armas',
  arequipa: 'Calle del monasterio de Santa Catalina en Arequipa',
  arequipa2: 'Claustro de columnas azules del monasterio de Santa Catalina, Arequipa',
  costa: 'Costa del Pacífico sur con acantilados de arena (foto referencial)',
} as const

const DESTINO: Record<string, keyof typeof FOTOS> = {
  Lima: 'lima',
  Arequipa: 'arequipa',
  Cusco: 'cusco',
  Nasca: 'nasca',
  Chala: 'costa',
}
/** Para no repetir la misma foto en tarjetas vecinas. Camaná queda sin foto hasta que el cliente cargue una. */
const POR_RUTA: Record<string, keyof typeof FOTOS> = { 'cusco-a-arequipa': 'arequipa2' }

const payload = await getPayload({ config })
const ids: Record<string, number | string> = {}
for (const [key, alt] of Object.entries(FOTOS)) {
  const found = await payload.find({ collection: 'media', where: { filename: { like: `${key}` } }, limit: 10 })
  const exact = found.docs.find((d) => d.filename === `${key}.jpg`)
  const doc = exact ?? (await payload.create({ collection: 'media', data: { alt }, filePath: path.join(dir, `${key}.jpg`) }))
  ids[key] = doc.id
}

const home = await payload.findGlobal({ slug: 'home', depth: 0 })
await payload.updateGlobal({
  slug: 'home',
  data: {
    slides: (home.slides ?? []).map((s, i) => (i === 0 ? { ...s, imagen: ids.panamericana as number } : s)),
    beneficiosImagen: ids.arequipa2 as number,
    ctaFinalImagen: ids.lima as number,
  },
})

const rutas = await payload.find({ collection: 'rutas', limit: 500, depth: 0 })
for (const r of rutas.docs) {
  const key = POR_RUTA[r.slug ?? ''] ?? DESTINO[r.destino]
  if (key) await payload.update({ collection: 'rutas', id: r.id, data: { imagen: ids[key] as number } })
}
await payload.updateGlobal({ slug: 'nosotros', data: { imagen: ids.arequipa2 as number } })

console.log('Fotos cargadas:', ids)
process.exit(0)
