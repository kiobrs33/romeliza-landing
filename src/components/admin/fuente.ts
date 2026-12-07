import { Figtree } from 'next/font/google'

/**
 * Figtree, la letra del sitio, también en el panel. next/font la descarga al compilar y la sirve
 * desde el propio dominio; basta con importar este módulo para que su @font-face llegue a la página.
 * custom.scss la usa por nombre en --font-body.
 */
export const figtreePanel = Figtree({ subsets: ['latin', 'latin-ext'], display: 'swap', fallback: ['system-ui', 'Arial'] })
