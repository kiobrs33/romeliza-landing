import type { CollectionConfig, Field, GlobalConfig, Tab } from 'payload'

/**
 * Payload arma la etiqueta desde el nombre del campo ("beneficiosTitulo" → "Beneficios Titulo"):
 * sin tildes y a veces sin sentido. Aquí van las etiquetas en español para todo el panel.
 * Un `label` escrito en el propio campo siempre gana.
 */
const ETIQUETAS: Record<string, string> = {
  titulo: 'Título',
  subtitulo: 'Subtítulo',
  descripcion: 'Descripción',
  caracteristicas: 'Características',
  texto: 'Texto',
  nombre: 'Nombre',
  imagen: 'Imagen',
  orden: 'Orden',
  slug: 'Dirección (URL)',
  origen: 'Origen',
  destino: 'Destino',
  activa: 'Activa',
  destacada: 'Destacada',
  hora: 'Hora',
  servicio: 'Servicio',
  ciudad: 'Ciudad',
  departamento: 'Departamento',
  horario: 'Horario de atención',
  pregunta: 'Pregunta',
  respuesta: 'Respuesta',
  domicilio: 'Domicilio',
  email: 'Correo electrónico',
  tipoDocumento: 'Tipo de documento',
  detalle: 'Detalle',
  pedido: 'Pedido',
  ip: 'IP de origen',
  estado: 'Estado',
  tipo: 'Tipo',
  historia: 'Historia',
  valores: 'Valores',
  cifras: 'Cifras',
  valor: 'Valor',
  etiqueta: 'Etiqueta',
  icono: 'Ícono',
  beneficios: 'Beneficios',
  beneficiosTitulo: 'Título de «¿Por qué elegirnos?»',
  rutasTitulo: 'Título de destinos',
  rutasSubtitulo: 'Subtítulo de destinos',
  mapaTitulo: 'Título del mapa',
  mapaSubtitulo: 'Subtítulo del mapa',
  encomiendasTitulo: 'Título de encomiendas',
  encomiendasTexto: 'Texto de encomiendas',
  faqTitulo: 'Título de preguntas frecuentes',
  ctaFinalTitulo: 'Título del cierre',
  ctaFinalTexto: 'Texto del cierre',
  nombreComercial: 'Nombre comercial',
  eslogan: 'Eslogan',
  logo: 'Logo',
  colorPrimario: 'Color principal',
  colorSecundario: 'Color secundario',
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  servicios: 'Servicios',
  requisitos: 'Requisitos',
  flota: 'Flota',
  slides: 'Diapositivas',
}

/** Celda Sí/No para las casillas en las listas (en vez de "verdadero" / "falso"). */
const CELDA_SI_NO = '/components/admin/CeldaSiNo#CeldaSiNo'

function etiquetarCampos(fields: Field[]): Field[] {
  return fields.map((f) => {
    const campo = { ...f } as Field & Record<string, unknown>
    const nombre = 'name' in campo ? String(campo.name) : ''
    if (nombre && campo.label === undefined && ETIQUETAS[nombre]) campo.label = ETIQUETAS[nombre]
    if (campo.type === 'checkbox') {
      const admin = (campo.admin ?? {}) as Record<string, unknown>
      const components = (admin.components ?? {}) as Record<string, unknown>
      if (!components.Cell) campo.admin = { ...admin, components: { ...components, Cell: CELDA_SI_NO } }
    }
    if ('fields' in campo && Array.isArray(campo.fields)) campo.fields = etiquetarCampos(campo.fields as Field[])
    if (campo.type === 'tabs') {
      campo.tabs = campo.tabs.map((t: Tab) => ({ ...t, fields: etiquetarCampos(t.fields) }))
    }
    return campo as Field
  })
}

export function etiquetar<T extends CollectionConfig | GlobalConfig>(config: T): T {
  return { ...config, fields: etiquetarCampos(config.fields) }
}
