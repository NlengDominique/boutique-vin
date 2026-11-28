import Image from 'next/image'
import type { Media } from '@/payload-types'
import { imageUrl } from '@/lib/media'
import { bottleSvg } from '@/lib/bottle'

export function ProductImage({
  media,
  alt,
  size = 'card',
  priority,
  sizes,
}: {
  media: Media | null
  alt: string
  size?: 'thumb' | 'card' | 'large'
  priority?: boolean
  sizes?: string
}) {
  const src = imageUrl(media, size)
  if (!src) {
    const svg = bottleSvg({ shape: 'bordeaux', glass: '#2B3A2F', capsule: '#5A1A2B' })
    return (
      <span
        className="product-image product-image--placeholder"
        role="img"
        aria-label={`${alt} (photo à venir)`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    )
  }
  const w = media?.sizes?.[size]?.width || media?.width || 560
  const h = media?.sizes?.[size]?.height || media?.height || 700
  return (
    <Image
      className="product-image"
      src={src}
      alt={media?.alt || alt}
      width={w}
      height={h}
      priority={priority}
      sizes={sizes ?? '(max-width: 700px) 50vw, 300px'}
    />
  )
}
