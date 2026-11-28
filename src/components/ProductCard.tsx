import Link from 'next/link'
import type { Product } from '@/payload-types'
import { asMedia } from '@/lib/data'
import { availabilityLabel, fcfa, offers, productMeta } from '@/lib/format'
import { ProductImage } from './ProductImage'

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const media = asMedia(product.images?.[0])
  const status =
    product.availability && product.availability !== 'in_stock' ? product.availability : null
  return (
    <article className="card">
      <div className={status === 'sold_out' ? 'card__media is-sold-out' : 'card__media'}>
        <Link
          href={`/vins/${product.slug}`}
          className="card__imglink"
          tabIndex={-1}
          aria-hidden="true"
        >
          <ProductImage media={media} alt={product.name} priority={priority} />
        </Link>
        {status === 'sold_out' ? (
          <span className="soldout">{availabilityLabel.sold_out}</span>
        ) : status ? (
          <span className={`card__status card__status--${status}`}>
            {availabilityLabel[status]}
          </span>
        ) : null}
      </div>
      <div className="card__body">
        <h3 className="card__title">
          <Link href={`/vins/${product.slug}`}>
            {product.name}
            {product.vintage ? <span className="card__vintage"> {product.vintage}</span> : null}
          </Link>
        </h3>
        <p className="card__meta">{productMeta({ ...product, vintage: null })}</p>
        <ul className="card__prices">
          {offers(product).map((o) => (
            <li key={o.key}>
              <span>{o.label}</span>
              <strong>{fcfa(o.price)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
