// Reglas del Libro de Reclamaciones, compartidas por el navegador y el servidor:
// el usuario ve los mismos mensajes antes y después de enviar.

export const TIPOS_DOCUMENTO = ['DNI', 'CE', 'PAS', 'RUC'] as const
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number]

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? '').trim().slice(0, max)

export function leerReclamo(fd: FormData) {
  return {
    nombreCompleto: str(fd, 'nombreCompleto', 200),
    tipoDocumento: str(fd, 'tipoDocumento', 10) as TipoDocumento,
    numeroDocumento: str(fd, 'numeroDocumento', 20).replace(/\s+/g, ''),
    domicilio: str(fd, 'domicilio', 300),
    telefono: str(fd, 'telefono', 30),
    email: str(fd, 'email', 200),
    menorDeEdad: fd.get('menorDeEdad') === 'on',
    apoderado: str(fd, 'apoderado', 200),
    tipoBien: str(fd, 'tipoBien', 20) as 'servicio' | 'producto',
    montoReclamado: str(fd, 'montoReclamado', 20),
    descripcionBien: str(fd, 'descripcionBien'),
    tipo: str(fd, 'tipo', 20) as 'reclamo' | 'queja',
    detalle: str(fd, 'detalle', 5000),
    pedido: str(fd, 'pedido', 3000),
    acepta: fd.get('acepta') === 'on',
  }
}
export type ReclamoData = ReturnType<typeof leerReclamo>

/** Cada mensaje dice qué falta y cómo corregirlo. */
const OBLIGATORIOS: Partial<Record<keyof ReclamoData, string>> = {
  nombreCompleto: 'Escribe tu nombre y apellidos',
  numeroDocumento: 'Escribe el número de tu documento',
  domicilio: 'Escribe tu domicilio: calle, número y distrito',
  telefono: 'Escribe un teléfono donde podamos llamarte',
  email: 'Escribe tu correo: ahí te llegará la constancia',
  descripcionBien: 'Cuéntanos qué contrataste: ruta, fecha de viaje o N.º de boleto',
  detalle: 'Cuéntanos qué pasó',
  pedido: 'Dinos qué solución esperas',
}

export function parseMonto(monto: string) {
  return monto ? Number(monto.replace(',', '.')) : undefined
}

export function validarReclamo(d: ReclamoData): Record<string, string> {
  const e: Record<string, string> = {}
  for (const [k, msg] of Object.entries(OBLIGATORIOS)) {
    if (!d[k as keyof ReclamoData]) e[k] = msg!
  }
  if (!TIPOS_DOCUMENTO.includes(d.tipoDocumento)) e.tipoDocumento = 'Elige tu tipo de documento'
  const n = d.numeroDocumento
  if (n && d.tipoDocumento === 'DNI' && !/^\d{8}$/.test(n))
    e.numeroDocumento = `El DNI debe tener 8 dígitos y tiene ${n.length}: revisa que no falte ni sobre ninguno`
  if (n && d.tipoDocumento === 'RUC' && !/^\d{11}$/.test(n))
    e.numeroDocumento = `El RUC debe tener 11 dígitos y tiene ${n.length}: revisa que no falte ni sobre ninguno`
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
    e.email = d.email.includes('@')
      ? 'Revisa tu correo: falta el dominio, por ejemplo nombre@gmail.com'
      : 'Revisa tu correo: falta la @, por ejemplo nombre@gmail.com'
  if (!['servicio', 'producto'].includes(d.tipoBien)) e.tipoBien = 'Elige si contrataste un servicio o un producto'
  if (!['reclamo', 'queja'].includes(d.tipo)) e.tipo = 'Elige si es un reclamo o una queja'
  if (d.menorDeEdad && !d.apoderado) e.apoderado = 'Escribe el nombre de tu padre, madre o apoderado'
  const monto = parseMonto(d.montoReclamado)
  if (monto !== undefined && (Number.isNaN(monto) || monto < 0))
    e.montoReclamado = 'Escribe solo el número, por ejemplo 70 o 70.50'
  if (!d.acepta) e.acepta = 'Marca la casilla para que podamos atender tu reclamación'
  return e
}

export function resumenErrores(n: number) {
  return n === 1 ? 'Falta corregir 1 dato:' : `Falta corregir ${n} datos:`
}
