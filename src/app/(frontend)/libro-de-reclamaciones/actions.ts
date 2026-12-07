'use server'

import { headers } from 'next/headers'

import { getConfiguracion, getPayloadClient } from '@/lib/payload'
import { leerReclamo, parseMonto, resumenErrores, validarReclamo } from '@/lib/reclamo'

export type ReclamoState =
  | { status: 'idle' }
  | {
      status: 'error'
      message: string
      fieldErrors?: Record<string, string>
      /** Lo que el usuario escribió, para volver a mostrarlo: un error nunca debe borrar el formulario. */
      values?: Record<string, string>
      /** Cambia en cada intento fallido para que el formulario se vuelva a montar con esos valores. */
      attempt: number
    }
  | { status: 'ok'; numero: string; fecha: string; fechaLimite: string; email: string; tipo: string; emailEnviado: boolean }

// Límite en memoria (una sola instancia). Solo cuenta hojas realmente registradas: corregir errores nunca bloquea.
// - Por documento: 3 hojas cada 10 minutos (evita duplicados por doble envío o recarga).
// - Por IP: 30 cada 10 minutos. Es alto a propósito: con CGNAT, muchos celulares comparten la misma IP pública.
const WINDOW_MS = 10 * 60 * 1000
const LIMITES = { doc: 3, ip: 30 }
const hits = new Map<string, number[]>()

function recientes(key: string, now: number) {
  const r = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  hits.set(key, r)
  return r
}
/** Si la clave superó su límite, devuelve desde cuándo se puede volver a enviar. */
function bloqueadoHasta(claves: [string, number][], now = Date.now()): Date | null {
  for (const [key, max] of claves) {
    const r = recientes(key, now)
    if (r.length >= max) return new Date(r[r.length - max] + WINDOW_MS)
  }
  return null
}
function registrar(claves: [string, number][], now = Date.now()) {
  for (const [key] of claves) recientes(key, now).push(now)
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const CAMPOS = [
  'nombreCompleto', 'tipoDocumento', 'numeroDocumento', 'domicilio', 'telefono', 'email', 'menorDeEdad', 'apoderado',
  'tipoBien', 'montoReclamado', 'descripcionBien', 'tipo', 'detalle', 'pedido', 'acepta',
] as const

export async function enviarReclamo(prev: ReclamoState, fd: FormData): Promise<ReclamoState> {
  const attempt = (prev.status === 'error' ? prev.attempt : 0) + 1
  const values = Object.fromEntries(CAMPOS.map((k) => [k, String(fd.get(k) ?? '').slice(0, 5000)]))
  const fail = (message: string, fieldErrors?: Record<string, string>): ReclamoState => ({
    status: 'error',
    message,
    fieldErrors,
    values,
    attempt,
  })

  // Honeypot: los bots suelen llenar todos los campos.
  if (String(fd.get('website') ?? '').trim()) return fail('No se pudo enviar el formulario.')

  // El navegador valida con las mismas reglas; esto es el respaldo.
  const data = leerReclamo(fd)
  const errors = validarReclamo(data)
  if (Object.keys(errors).length) return fail(resumenErrores(Object.keys(errors).length), errors)

  const h = await headers()
  const ip = (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'sin-ip').trim()
  const claves: [string, number][] = [
    [`doc:${data.tipoDocumento}:${data.numeroDocumento}`, LIMITES.doc],
    [`ip:${ip}`, LIMITES.ip],
  ]
  const hasta = bloqueadoHasta(claves)
  if (hasta) {
    const hora = hasta.toLocaleTimeString('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' })
    return fail(
      `Ya recibimos varias hojas con este documento en los últimos minutos. Podrás enviar otra desde las ${hora}; tus datos siguen aquí. Si es urgente, acércate a cualquier agencia y pide el Libro de Reclamaciones físico.`,
    )
  }
  const monto = parseMonto(data.montoReclamado)
  const { acepta: _acepta, ...registro } = data

  const payload = await getPayloadClient()
  let doc
  try {
    doc = await payload.create({
      collection: 'reclamaciones',
      overrideAccess: true,
      data: { ...registro, montoReclamado: monto, apoderado: data.menorDeEdad ? data.apoderado : undefined, ip },
    })
  } catch (err) {
    payload.logger.error({ err }, 'Error al registrar reclamo')
    return fail('No pudimos registrar tu reclamación por un problema nuestro. Tus datos siguen aquí: vuelve a intentarlo en un momento o acércate a cualquier agencia.')
  }
  registrar(claves)

  const config = await getConfiguracion()
  const fecha = new Date(doc.createdAt).toLocaleString('es-PE', { timeZone: 'America/Lima' })
  const fechaLimite = doc.fechaLimite
    ? new Date(doc.fechaLimite).toLocaleDateString('es-PE', { timeZone: 'America/Lima' })
    : ''
  const tipoLabel = doc.tipo === 'queja' ? 'Queja' : 'Reclamo'

  const resumen = `
    <p><strong>Hoja de reclamación N.º ${doc.numero}</strong> — ${escapeHtml(tipoLabel)}</p>
    <p>Fecha: ${fecha}<br/>Proveedor: ${escapeHtml(config.razonSocial)} — RUC ${escapeHtml(config.ruc)}</p>
    <p>Consumidor: ${escapeHtml(doc.nombreCompleto)} (${doc.tipoDocumento} ${escapeHtml(doc.numeroDocumento)})<br/>
    Domicilio: ${escapeHtml(doc.domicilio)}<br/>Teléfono: ${escapeHtml(doc.telefono)}<br/>Email: ${escapeHtml(doc.email)}</p>
    <p>Bien contratado (${doc.tipoBien}): ${escapeHtml(doc.descripcionBien)}${doc.montoReclamado != null ? `<br/>Monto: S/ ${doc.montoReclamado}` : ''}</p>
    <p><strong>Detalle:</strong><br/>${escapeHtml(doc.detalle).replace(/\n/g, '<br/>')}</p>
    <p><strong>Pedido:</strong><br/>${escapeHtml(doc.pedido).replace(/\n/g, '<br/>')}</p>
    <p>Fecha máxima de respuesta: ${fechaLimite} (15 días hábiles).</p>`

  // Solo decimos "te enviamos una copia" si el correo realmente salió.
  let emailEnviado = false
  try {
    await payload.sendEmail({
      to: doc.email,
      subject: `Constancia de ${tipoLabel.toLowerCase()} N.º ${doc.numero} — ${config.nombreComercial}`,
      html: `<p>Hola ${escapeHtml(doc.nombreCompleto)}, hemos registrado tu ${tipoLabel.toLowerCase()}. Esta es tu constancia:</p>${resumen}`,
    })
    // Sin adaptador SMTP, Payload solo escribe el correo en la consola: no cuenta como enviado.
    emailEnviado = Boolean(process.env.SMTP_HOST)
    const destino = config.emailReclamos || config.email
    if (destino) {
      await payload.sendEmail({ to: destino, subject: `Nuevo ${tipoLabel.toLowerCase()} N.º ${doc.numero}`, html: resumen })
    }
  } catch (err) {
    payload.logger.error({ err }, 'No se pudo enviar el correo del reclamo')
  }

  return { status: 'ok', numero: doc.numero!, fecha, fechaLimite, email: doc.email, tipo: tipoLabel, emailEnviado }
}
