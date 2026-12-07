import type { GlobalConfig } from 'payload'

import { anyone } from '../lib/access'
import { revalidateGlobal } from '../lib/revalidate'

export const ICONOS = [
  { label: 'Escudo (seguridad)', value: 'shield' },
  { label: 'Reloj (puntualidad)', value: 'clock' },
  { label: 'Asiento (comodidad)', value: 'seat' },
  { label: 'Bus', value: 'bus' },
  { label: 'Caja (encomiendas)', value: 'box' },
  { label: 'Ubicación', value: 'pin' },
  { label: 'Estrella', value: 'star' },
  { label: 'Usuarios', value: 'users' },
]

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Página de inicio',
  admin: { group: 'Contenido' },
  access: { read: anyone },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Portada (hero)',
          fields: [
            {
              name: 'slides',
              type: 'array',
              labels: { singular: 'Diapositiva', plural: 'Diapositivas' },
              minRows: 1,
              maxRows: 6,
              fields: [
                { name: 'titulo', type: 'text', required: true },
                { name: 'subtitulo', type: 'textarea' },
                { name: 'imagen', type: 'upload', relationTo: 'media' },
                {
                  type: 'row',
                  fields: [
                    { name: 'ctaTexto', label: 'Texto del botón', type: 'text' },
                    {
                      name: 'ctaUrl',
                      label: 'Enlace del botón',
                      type: 'text',
                      admin: { description: 'Vacío = WhatsApp de ventas. Ej.: /rutas' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Cifras y beneficios',
          fields: [
            {
              name: 'cifras',
              type: 'array',
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'valor', type: 'text', required: true, admin: { description: 'Ej.: +25' } },
                    { name: 'etiqueta', type: 'text', required: true, admin: { description: 'Ej.: años de experiencia' } },
                  ],
                },
              ],
            },
            { name: 'beneficiosTitulo', type: 'text', defaultValue: '¿Por qué viajar con Romeliza?' },
            { name: 'beneficiosImagen', label: 'Foto junto a los beneficios', type: 'upload', relationTo: 'media' },
            {
              name: 'beneficios',
              type: 'array',
              maxRows: 8,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'icono', type: 'select', options: ICONOS, defaultValue: 'star' },
                    { name: 'titulo', type: 'text', required: true },
                  ],
                },
                { name: 'descripcion', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Secciones',
          fields: [
            { name: 'rutasTitulo', type: 'text', defaultValue: 'Nuestros destinos' },
            { name: 'rutasSubtitulo', type: 'text' },
            { name: 'mapaTitulo', type: 'text', defaultValue: 'Estamos presentes en todo el sur del Perú' },
            { name: 'mapaSubtitulo', type: 'text' },
            { name: 'encomiendasTitulo', type: 'text', defaultValue: 'Envía tus encomiendas y carga' },
            { name: 'encomiendasTexto', type: 'textarea' },
            { name: 'faqTitulo', type: 'text', defaultValue: 'Preguntas frecuentes' },
            { name: 'ctaFinalTitulo', type: 'text', defaultValue: '¿Listo para viajar?' },
            { name: 'ctaFinalTexto', type: 'text' },
            { name: 'ctaFinalImagen', label: 'Foto de fondo del cierre', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
