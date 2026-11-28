import { fcfa, type Offer } from './format'

export function waLink(number: string, text?: string): string {
  const n = (number || '').replace(/\D/g, '')
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

/** Message prérempli : le nom du produit, le format choisi, son prix et la quantité. */
export function orderMessage(opts: {
  productName: string
  vintage?: string | null
  offer?: Offer
  url?: string
  qty?: number
}): string {
  const name = [opts.productName, opts.vintage].filter(Boolean).join(' ')
  const line = opts.offer
    ? `${name} — ${opts.offer.label.toLowerCase()} — ${fcfa(opts.offer.price)}`
    : name
  const lines = ['Bonjour, je souhaite commander :', '', line]
  if (opts.url) lines.push(opts.url)
  lines.push('', opts.qty ? `Quantité : ${opts.qty}` : 'Quantité : ')
  return lines.join('\n')
}

/** Message récapitulatif du panier : une seule conversation pour toute la commande. */
export function cartMessage(
  lines: { name: string; vintage?: string | null; label: string; price: number; qty: number }[],
): string {
  const rows = lines.map(
    (l) =>
      `• ${l.qty} × ${[l.name, l.vintage].filter(Boolean).join(' ')} — ${l.label.toLowerCase()} — ${fcfa(l.price * l.qty)}`,
  )
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0)
  return ['Bonjour, je souhaite commander :', '', ...rows, '', `Total : ${fcfa(total)}`].join('\n')
}
