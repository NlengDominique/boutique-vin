import { fcfa, type Offer } from './format'

export function waLink(number: string, text?: string): string {
  const n = (number || '').replace(/\D/g, '')
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

/** Message prérempli : le nom du produit, le format choisi et son prix ; le client complète la quantité. */
export function orderMessage(opts: {
  productName: string
  vintage?: string | null
  offer?: Offer
  url?: string
}): string {
  const name = [opts.productName, opts.vintage].filter(Boolean).join(' ')
  const line = opts.offer
    ? `${name} — ${opts.offer.label.toLowerCase()} — ${fcfa(opts.offer.price)}`
    : name
  const lines = ['Bonjour, je souhaite commander :', '', line]
  if (opts.url) lines.push(opts.url)
  lines.push('', 'Quantité : ')
  return lines.join('\n')
}
