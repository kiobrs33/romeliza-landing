import type { CollectionConfig } from 'payload'

import { anyone } from '../lib/access'
import { CATEGORIAS_FAQ, opciones } from '../lib/opciones'
import { revalidateAfterChange, revalidateAfterDelete } from '../lib/revalidate'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'Pregunta frecuente', plural: 'Preguntas frecuentes' },
  admin: { useAsTitle: 'pregunta', defaultColumns: ['pregunta', 'categoria', 'orden'], group: 'Contenido' },
  access: { read: anyone },
  defaultSort: 'orden',
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'pregunta', type: 'text', required: true },
    { name: 'respuesta', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'categoria',
          label: 'Categoría',
          type: 'select',
          defaultValue: 'general',
          options: opciones(CATEGORIAS_FAQ),
        },
        { name: 'orden', type: 'number', defaultValue: 0 },
        { name: 'enInicio', label: 'Mostrar en inicio', type: 'checkbox', defaultValue: true },
      ],
    },
  ],
}
