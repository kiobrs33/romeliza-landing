import { SERVICIOS_BUS } from '@/collections/Rutas'
import type { Ruta } from '@/payload-types'

import type { RutaPedido } from '@/components/BuscadorPasaje'
import type { SalidaOpcion } from '@/components/PedidoWhatsApp'

export const SERVICIO: Record<string, string> = Object.fromEntries(SERVICIOS_BUS.map((s) => [s.value, s.label]))

export function salidasDeRuta(ruta: Ruta): SalidaOpcion[] {
  return (ruta.horarios ?? []).map((h) => ({ hora: h.hora, servicio: h.servicio ? SERVICIO[h.servicio] : undefined }))
}

/** Solo lo que el pedido de la portada necesita en el navegador. */
export function rutaPedido(r: Ruta): RutaPedido {
  return {
    slug: r.slug ?? '',
    origen: r.origen,
    destino: r.destino,
    precioDesde: r.precioDesde,
    duracion: r.duracion,
    whatsapp: r.whatsapp,
    salidas: salidasDeRuta(r),
  }
}

/** Ciudades con agencia que recibe encomiendas o carga, para la guía de remisión. */
export function ciudadesEncomienda(oficinas: { ciudad: string; servicios?: string[] | null }[]): string[] {
  const c = oficinas.filter((o) => !o.servicios || o.servicios.some((s) => s === 'encomiendas' || s === 'carga')).map((o) => o.ciudad)
  return [...new Set(c)].sort((a, b) => a.localeCompare(b, 'es'))
}
