/** Normaliza un número peruano y arma un enlace wa.me con mensaje prellenado. */
export function normalizePhone(phone?: string | null): string {
  const digits = (phone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`
  return digits
}

export function buildWaLink(phone?: string | null, message?: string): string {
  const number = normalizePhone(phone)
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function rutaMessage(origen: string, destino: string, custom?: string | null): string {
  if (custom && custom.trim()) return custom
  return `Hola Romeliza, quiero comprar un pasaje de ${origen} a ${destino}. Fecha de viaje: ___ . Cantidad de pasajeros: ___`
}

/** "999999999" → "+51 999 999 999" para mostrar el número oficial. */
export function formatPhone(phone?: string | null): string {
  const n = normalizePhone(phone)
  if (n.length === 11 && n.startsWith('51')) return `+51 ${n.slice(2, 5)} ${n.slice(5, 8)} ${n.slice(8)}`
  return phone || ''
}

/** "2026-12-20" → "sábado 20 de diciembre". */
export function formatFecha(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
}

export type Pedido = {
  origen: string
  destino: string
  fecha: string
  pasajeros: number
  hora?: string
  servicio?: string
}

/** Mensaje completo para WhatsApp: el asesor recibe un pedido listo, sin campos por completar. */
export function pedidoMessage(p: Pedido): string {
  const pasajes = p.pasajeros === 1 ? '1 pasaje' : `${p.pasajeros} pasajes`
  // "Cama 180° (VIP)" → "Cama 180° VIP": sin paréntesis dentro de paréntesis.
  const servicio = p.servicio?.replace(/[()]/g, '').replace(/\s+/g, ' ').trim()
  const salida = p.hora ? `, salida de las ${p.hora}${servicio ? ` (${servicio})` : ''}` : ''
  return `Hola Romeliza, quiero comprar ${pasajes} de ${p.origen} a ${p.destino} para el ${formatFecha(p.fecha)}${salida}. ¿Hay asientos disponibles?`
}
