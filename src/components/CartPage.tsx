'use client'

import Link from 'next/link'
import { cartCount, cartTotal, clearCart, removeLine, setQty, useCart } from '@/lib/cart'
import { fcfa } from '@/lib/format'
import { cartMessage, waLink } from '@/lib/whatsapp'
import { QtyStepper } from './QtyStepper'
import { WhatsAppIcon } from './WhatsAppIcon'

export function CartPage({ whatsapp }: { whatsapp: string }) {
  const lines = useCart()
  if (!lines.length) {
    return (
      <div className="empty">
        <p>Votre panier est vide. Parcourez la cave et ajoutez les vins qui vous plaisent.</p>
        <Link className="btn btn--wine" href="/vins">
          Découvrir la cave
        </Link>
      </div>
    )
  }
  const n = cartCount(lines)
  return (
    <div className="cart">
      <ul className="cart__lines">
        {lines.map((l) => (
          <li key={l.id} className="cart__line">
            <div className="cart__info">
              <Link href={l.path || '/vins'} className="cart__name">
                {l.name}
                {l.vintage ? <span className="card__vintage"> {l.vintage}</span> : null}
              </Link>
              <span className="cart__format">
                {l.label} · {fcfa(l.price)}
              </span>
            </div>
            <QtyStepper
              value={l.qty}
              onChange={(q) => setQty(l.id, q)}
              label={`Quantité de ${l.name}`}
            />
            <strong className="cart__sum">{fcfa(l.price * l.qty)}</strong>
            <button
              type="button"
              className="cart__remove"
              onClick={() => removeLine(l.id)}
              aria-label={`Retirer ${l.name} du panier`}
            >
              Retirer
            </button>
          </li>
        ))}
      </ul>
      <div className="cart__summary">
        <p className="cart__total">
          <span>
            Total ({n} article{n > 1 ? 's' : ''})
          </span>
          <strong>{fcfa(cartTotal(lines))}</strong>
        </p>
        <p className="order__hint">
          Hors frais de livraison. Nous confirmons la disponibilité et la livraison sur WhatsApp ;
          paiement à la livraison.
        </p>
        <a
          className="btn btn--wa btn--block"
          href={waLink(whatsapp, cartMessage(lines))}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon />
          Envoyer la commande sur WhatsApp
        </a>
        <button type="button" className="btn btn--wa-outline btn--block" onClick={clearCart}>
          Vider le panier
        </button>
      </div>
    </div>
  )
}
