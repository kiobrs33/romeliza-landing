import Image from 'next/image'

import type { Media as MediaDoc } from '@/payload-types'

type Props = {
  media?: MediaDoc | number | string | null
  size?: 'thumb' | 'card' | 'hero'
  className?: string
  sizes?: string
  priority?: boolean
}

// Payload arma URLs absolutas con serverURL; las del propio sitio se usan relativas para next/image.
const ORIGEN = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || ''
const relativa = (url: string) => (ORIGEN && url.startsWith(ORIGEN + '/') ? url.slice(ORIGEN.length) : url)

/** Renderiza una imagen del CMS. Si no hay imagen, no renderiza nada (el contenedor muestra su fondo). */
export function Media({ media, size, className, sizes = '100vw', priority }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const variant = size ? media.sizes?.[size] : undefined
  const url = relativa(variant?.url || media.url)
  return (
    <Image
      src={url}
      alt={media.alt || ''}
      fill
      sizes={sizes}
      priority={priority}
      className={className ?? 'object-cover'}
    />
  )
}
