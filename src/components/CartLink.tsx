'use client'

import Link from 'next/link'
import { cartCount, useCart } from '@/lib/cart'

export function CartLink() {
  const n = cartCount(useCart())
  return (
    <Link
      href="/panier"
      className="iconbtn cartlink"
      aria-label={n ? `Panier, ${n} article${n > 1 ? 's' : ''}` : 'Panier'}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8zM9 8V6.5a3 3 0 0 1 6 0V8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      {n ? (
        <span className="cartlink__badge" aria-hidden="true">
          {n}
        </span>
      ) : null}
    </Link>
  )
}
