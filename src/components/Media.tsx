import Image from 'next/image'

import type { Media as MediaDoc } from '@/payload-types'

type Props = {
  media?: MediaDoc | number | string | null
  size?: 'thumb' | 'card' | 'hero'
  className?: string
  sizes?: string
  priority?: boolean
}

/** Renderiza una imagen del CMS. Si no hay imagen, no renderiza nada (el contenedor muestra su fondo). */
export function Media({ media, size, className, sizes = '100vw', priority }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const variant = size ? media.sizes?.[size] : undefined
  const url = variant?.url || media.url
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
