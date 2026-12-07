/** Opciones de los campos select de las colecciones: una sola fuente. */

export const DIAS = [
  { label: 'Todos los días', value: 'diario' },
  { label: 'Lunes', value: 'lun' },
  { label: 'Martes', value: 'mar' },
  { label: 'Miércoles', value: 'mie' },
  { label: 'Jueves', value: 'jue' },
  { label: 'Viernes', value: 'vie' },
  { label: 'Sábado', value: 'sab' },
  { label: 'Domingo', value: 'dom' },
] as const

export const SERVICIOS_BUS = [
  { label: 'Económico', value: 'economico' },
  { label: 'Semicama', value: 'semicama' },
  { label: 'Cama 160°', value: 'cama160' },
  { label: 'Cama 180° (VIP)', value: 'cama180' },
] as const

export const TIPOS_OFICINA = [
  { label: 'Agencia', value: 'agencia' },
  { label: 'Terminal / Boletería', value: 'terminal' },
  { label: 'Oficina principal', value: 'principal' },
  { label: 'Almacén de carga', value: 'almacen' },
] as const

export const SERVICIOS_OFICINA = [
  { label: 'Venta de pasajes', value: 'pasajes' },
  { label: 'Encomiendas', value: 'encomiendas' },
  { label: 'Carga', value: 'carga' },
] as const

export const CATEGORIAS_FAQ = [
  { label: 'General', value: 'general' },
  { label: 'Compra de pasajes', value: 'compra' },
  { label: 'Equipaje', value: 'equipaje' },
  { label: 'Menores y documentos', value: 'documentos' },
  { label: 'Mascotas', value: 'mascotas' },
  { label: 'Encomiendas', value: 'encomiendas' },
] as const

export const ESTADOS_RECLAMO = [
  { label: 'Pendiente', value: 'pendiente' },
  { label: 'En revisión', value: 'revision' },
  { label: 'Respondido', value: 'respondido' },
  { label: 'Cerrado', value: 'cerrado' },
] as const

export const etiqueta = (lista: readonly { label: string; value: string }[], v?: string | null) =>
  lista.find((o) => o.value === v)?.label ?? v ?? ''

/** Payload pide arreglos mutables en `options`. */
export const opciones = <T extends readonly { label: string; value: string }[]>(l: T) => l.map((o) => ({ ...o }))
