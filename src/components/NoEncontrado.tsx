import Link from 'next/link'

import { Icon } from './Icon'

/** Contenido de la página 404: qué pasó y dos salidas útiles. */
export function NoEncontrado() {
  return (
    <div className="container-x grid min-h-[60vh] content-center py-20">
      <h1 className="section-title max-w-[18ch]">No encontramos esta página</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-ink-2">
        Puede que la ruta ya no esté activa o que el enlace tenga un error. Busca tu pasaje desde el inicio o revisa todas nuestras rutas.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/#pasaje" className="btn-go">
          Buscar mi pasaje <Icon name="arrow" className="h-4 w-4" />
        </Link>
        <Link href="/rutas" className="btn-outline">
          Ver rutas y horarios
        </Link>
      </div>
    </div>
  )
}
