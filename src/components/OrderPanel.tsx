'use client'

import { useId, useState } from 'react'
import type { Product } from '@/payload-types'
import { availabilityLabel, fcfa, offers } from '@/lib/format'
import { orderMessage, waLink } from '@/lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Prix (à l'unité et/ou au carton), disponibilité et bouton « Commander sur WhatsApp ». */
export function OrderPanel({
  product,
  whatsapp,
  url,
}: {
  product: Pick<
    Product,
    'name' | 'vintage' | 'sale' | 'price' | 'caseUnits' | 'casePrice' | 'availability'
  >
  whatsapp: string
  url: string
}) {
  const id = useId()
  const list = offers(product)
  const [chosen, setChosen] = useState(0)
  const offer = list[chosen]
  const availability = product.availability ?? 'in_stock'
  const href = waLink(
    whatsapp,
    orderMessage({ productName: product.name, vintage: product.vintage, offer, url }),
  )

  return (
    <div className="order">
      {list.length > 1 ? (
        <fieldset className="order__offers">
          <legend className="sr-only">Choisissez le format</legend>
          {list.map((o, i) => (
            <label key={o.key} className="order__offer">
              <input
                type="radio"
                name={`${id}-offer`}
                checked={chosen === i}
                onChange={() => setChosen(i)}
              />
              <span className="order__offer-name">
                {o.label}
                {o.key === 'case' && product.caseUnits ? (
                  <small>soit {fcfa(Math.round(o.price / product.caseUnits))} la bouteille</small>
                ) : null}
              </span>
              <span className="order__offer-price">{fcfa(o.price)}</span>
            </label>
          ))}
        </fieldset>
      ) : offer ? (
        <p className="order__price">
          {fcfa(offer.price)}
          {offer.key === 'case' ? (
            <span className="order__unit"> le {offer.label.toLowerCase()}</span>
          ) : null}
        </p>
      ) : null}
      <p className={`order__availability order__availability--${availability}`}>
        {availabilityLabel[availability]}
      </p>
      <a className="btn btn--wa btn--block" href={href} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon />
        Commander sur WhatsApp
      </a>
      <p className="order__hint">
        Précisez la quantité dans le message. Nous confirmons la disponibilité et la livraison avec
        vous. Paiement à la livraison.
      </p>
    </div>
  )
}
