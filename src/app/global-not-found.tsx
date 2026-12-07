// 404 para URLs que no coinciden con ninguna ruta: el sitio tiene dos layouts raíz (sitio y panel),
// así que esta página trae sus propios estilos y fuente.
import './(frontend)/styles.css'

import type { Metadata } from 'next'
import { Figtree } from 'next/font/google'
import Link from 'next/link'

import { Wordmark } from '@/components/Header'
import { NoEncontrado } from '@/components/NoEncontrado'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree', display: 'swap' })

export const metadata: Metadata = {
  title: 'Página no encontrada | Romeliza',
  robots: { index: false },
}

export default function GlobalNotFound() {
  return (
    <html lang="es-PE" className={figtree.variable}>
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-line bg-white">
          <div className="container-x flex h-18 items-center">
            <Link href="/" className="flex min-h-11 items-center" aria-label="Romeliza, inicio">
              <Wordmark nombre="Romeliza" className="text-navy" />
            </Link>
          </div>
        </header>
        <main className="flex-1">
          <NoEncontrado />
        </main>
      </body>
    </html>
  )
}
