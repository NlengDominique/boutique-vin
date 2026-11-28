'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { Media } from '@/payload-types'
import { bottleSvg } from '@/lib/bottle'
import { imageUrl } from '@/lib/media'

export function Gallery({
  images,
  alt,
  soldOut,
}: {
  images: Media[]
  alt: string
  soldOut?: boolean
}) {
  const [active, setActive] = useState(0)
  if (!images.length) {
    return (
      <div className="gallery">
        <span
          className={`gallery__main product-image--placeholder${soldOut ? ' is-sold-out' : ''}`}
          role="img"
          aria-label={`${alt} (photo à venir)`}
          dangerouslySetInnerHTML={{
            __html: bottleSvg({ shape: 'bordeaux', glass: '#2B3A2F', capsule: '#5A1A2B' }),
          }}
        />
      </div>
    )
  }
  const m = images[active]
  const src = imageUrl(m, 'large') || ''
  return (
    <div className="gallery">
      <div className={soldOut ? 'gallery__main is-sold-out' : 'gallery__main'}>
        {soldOut ? <span className="soldout">Épuisé</span> : null}
        <Image
          src={src}
          alt={m.alt || alt}
          width={m.sizes?.large?.width || m.width || 1100}
          height={m.sizes?.large?.height || m.height || 1375}
          priority
          sizes="(max-width: 880px) 100vw, 50vw"
        />
      </div>
      {images.length > 1 ? (
        <div className="gallery__thumbs">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              className={i === active ? 'is-active' : undefined}
              onClick={() => setActive(i)}
              aria-label={`Voir la photo ${i + 1}`}
              aria-pressed={i === active}
            >
              <Image src={imageUrl(img, 'thumb') || ''} alt="" width={80} height={100} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
