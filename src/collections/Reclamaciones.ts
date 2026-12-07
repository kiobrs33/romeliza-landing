import type { CollectionConfig } from 'payload'

import { authenticated } from '../lib/access'
import { addBusinessDays } from '../lib/businessDays'
import { ESTADOS_RECLAMO, opciones } from '../lib/opciones'

/**
 * Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor, D.S. 011-2011-PCM y modificatorias).
 * - Solo el sitio (Server Action con overrideAccess) crea registros; la API pública no puede leer ni crear.
 * - Los registros no se eliminan: deben conservarse al menos 2 años.
 * - Plazo de respuesta: 15 días hábiles.
 */
export const Reclamaciones: CollectionConfig = {
  slug: 'reclamaciones',
  labels: { singular: 'Hoja de reclamación', plural: 'Libro de Reclamaciones' },
  admin: {
    useAsTitle: 'numero',
    defaultColumns: ['numero', 'tipo', 'nombreCompleto', 'estado', 'fechaLimite', 'createdAt'],
    group: 'Atención al cliente',
    listSearchableFields: ['numero', 'nombreCompleto', 'numeroDocumento', 'email'],
  },
  access: {
    create: authenticated,
    read: authenticated,
    update: authenticated,
    delete: () => false,
  },
  defaultSort: '-createdAt',
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const year = new Date().getFullYear()
          const { totalDocs } = await req.payload.count({
            collection: 'reclamaciones',
            where: { numero: { like: `${year}-` } },
            req,
          })
          data.numero = `${year}-${String(totalDocs + 1).padStart(6, '0')}`
          data.fechaLimite = addBusinessDays(new Date(), 15).toISOString()
          data.estado = 'pendiente'
        }
        if (data.respuesta && data.estado === 'pendiente') data.estado = 'respondido'
        if (data.respuesta && !data.fechaRespuesta) data.fechaRespuesta = new Date().toISOString()
        return data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'numero', label: 'N.º', type: 'text', unique: true, admin: { readOnly: true } },
        {
          name: 'fechaLimite',
          label: 'Fecha límite de respuesta',
          type: 'date',
          admin: { readOnly: true, date: { displayFormat: 'dd/MM/yyyy' } },
        },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      defaultValue: 'pendiente',
      options: opciones(ESTADOS_RECLAMO),
      admin: { position: 'sidebar' },
    },
    {
      type: 'collapsible',
      label: '1. Identificación del consumidor reclamante',
      fields: [
        { name: 'nombreCompleto', label: 'Nombre completo', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'tipoDocumento',
              type: 'select',
              required: true,
              options: [
                { label: 'DNI', value: 'DNI' },
                { label: 'Carné de extranjería', value: 'CE' },
                { label: 'Pasaporte', value: 'PAS' },
                { label: 'RUC', value: 'RUC' },
              ],
            },
            { name: 'numeroDocumento', label: 'N.º de documento', type: 'text', required: true },
          ],
        },
        { name: 'domicilio', type: 'text', required: true },
        {
          type: 'row',
          fields: [
            { name: 'telefono', label: 'Teléfono', type: 'text', required: true },
            { name: 'email', type: 'email', required: true },
          ],
        },
        { name: 'menorDeEdad', label: 'Es menor de edad', type: 'checkbox' },
        {
          name: 'apoderado',
          label: 'Padre, madre o apoderado',
          type: 'text',
          admin: { condition: (_, s) => Boolean(s?.menorDeEdad) },
        },
      ],
    },
    {
      type: 'collapsible',
      label: '2. Identificación del bien contratado',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'tipoBien',
              label: 'Tipo de bien',
              type: 'select',
              required: true,
              options: [
                { label: 'Servicio', value: 'servicio' },
                { label: 'Producto', value: 'producto' },
              ],
            },
            { name: 'montoReclamado', label: 'Monto reclamado (S/)', type: 'number', min: 0 },
          ],
        },
        { name: 'descripcionBien', label: 'Descripción', type: 'textarea', required: true },
      ],
    },
    {
      type: 'collapsible',
      label: '3. Detalle de la reclamación y pedido del consumidor',
      fields: [
        {
          name: 'tipo',
          label: 'Reclamo o queja',
          type: 'select',
          required: true,
          options: [
            { label: 'Reclamo (disconformidad con el producto o servicio)', value: 'reclamo' },
            { label: 'Queja (malestar respecto a la atención)', value: 'queja' },
          ],
        },
        { name: 'detalle', type: 'textarea', required: true },
        { name: 'pedido', type: 'textarea', required: true },
      ],
    },
    {
      type: 'collapsible',
      label: '4. Observaciones y acciones adoptadas por el proveedor',
      fields: [
        { name: 'respuesta', type: 'textarea' },
        {
          name: 'fechaRespuesta',
          label: 'Fecha de respuesta',
          type: 'date',
          admin: { date: { displayFormat: 'dd/MM/yyyy' } },
        },
      ],
    },
    {
      name: 'ip',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar', description: 'Desde dónde se envió la hoja. Solo como respaldo.' },
    },
  ],
}
