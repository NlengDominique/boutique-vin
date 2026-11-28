import type { Product } from '@/payload-types'

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

export function fcfa(n: number): string {
  // Espace fine insécable entre milliers, comme sur une ardoise de cave.
  return `${nf.format(n).replace(/\s/g, ' ')} FCFA`
}

export function productMeta(p: Pick<Product, 'origin' | 'vintage' | 'volume'>): string {
  return [p.origin, p.vintage, p.volume].filter(Boolean).join(', ')
}

export const availabilityLabel: Record<string, string> = {
  in_stock: 'En stock',
  on_order: 'Sur commande',
  sold_out: 'Épuisé',
}

export type Offer = { key: 'unit' | 'case'; label: string; price: number }

/** Façons d'acheter le produit : à l'unité, au carton, ou les deux. */
export function offers(p: Pick<Product, 'sale' | 'price' | 'caseUnits' | 'casePrice'>): Offer[] {
  const list: Offer[] = []
  if (p.sale !== 'case' && typeof p.price === 'number')
    list.push({ key: 'unit', label: 'À l’unité', price: p.price })
  if (p.sale !== 'unit' && typeof p.casePrice === 'number')
    list.push({ key: 'case', label: `Carton de ${p.caseUnits ?? 6}`, price: p.casePrice })
  return list
}
