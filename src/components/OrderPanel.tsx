'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import type { Product } from '@/payload-types'
import { availabilityLabel, fcfa, offers } from '@/lib/format'
import { orderMessage, waLink } from '@/lib/whatsapp'
import { addLine } from '@/lib/cart'
import { WhatsAppIcon } from './WhatsAppIcon'
import { QtyStepper } from './QtyStepper'

/** Prix, quantité, ajout au panier et bouton « Commander sur WhatsApp ». */
export function OrderPanel({
  product,
  whatsapp,
  url,
}: {
  product: Pick<
    Product,
    'slug' | 'name' | 'vintage' | 'sale' | 'price' | 'caseUnits' | 'casePrice' | 'availability'
  >
  whatsapp: string
  url: string
}) {
  const id = useId()
  const list = offers(product)
  const [chosen, setChosen] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const offer = list[chosen]
  const availability = product.availability ?? 'in_stock'
  const href = waLink(
    whatsapp,
    orderMessage({ productName: product.name, vintage: product.vintage, offer, url, qty }),
  )

  const add = () => {
    if (!offer) return
    addLine({
      id: `${product.slug}:${offer.key}`,
      name: product.name,
      vintage: product.vintage,
      label: offer.label,
      price: offer.price,
      qty,
      path: `/vins/${product.slug}`,
    })
    setAdded(true)
  }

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
                onChange={() => {
                  setChosen(i)
                  setAdded(false)
                }}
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

      <div className="order__qty">
        <span id={`${id}-qty`}>Quantité</span>
        <QtyStepper
          value={qty}
          onChange={(n) => {
            setQty(n)
            setAdded(false)
          }}
          label="Quantité"
        />
        {offer ? <strong className="order__subtotal">{fcfa(offer.price * qty)}</strong> : null}
      </div>

      <div className="order__actions">
        <button
          type="button"
          className="btn btn--wine btn--block"
          onClick={add}
          disabled={!offer || availability === 'sold_out'}
        >
          {added ? 'Ajouté au panier ✓' : 'Ajouter au panier'}
        </button>
        <a className="btn btn--wa btn--block" href={href} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          Commander ce produit sur WhatsApp
        </a>
      </div>
      <p className="order__live" role="status">
        {added ? (
          <>
            {qty} ajouté{qty > 1 ? 's' : ''}.{' '}
            <Link className="link" href="/panier">
              Voir le panier
            </Link>
          </>
        ) : null}
      </p>
      <p className="order__hint">
        Regroupez plusieurs vins dans le panier : une seule conversation WhatsApp pour toute la
        commande. Nous confirmons la disponibilité et la livraison avec vous. Paiement à la
        livraison.
      </p>
    </div>
  )
}
