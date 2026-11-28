import 'server-only'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { Category, Media, Product, Setting } from '@/payload-types'

export const payload = cache(async () => getPayload({ config }))

const TTL = 300 // secondes ; l'administration invalide le cache dès qu'un contenu change

const loadSettings = unstable_cache(
  async (): Promise<Setting> => {
    const p = await payload()
    return p.findGlobal({ slug: 'settings', depth: 1 })
  },
  ['settings'],
  { tags: ['settings'], revalidate: TTL },
)
export const getSettings = cache(loadSettings)

export type CategoryWithCount = Category & { count: number; cover: Media | null }

const loadCategories = unstable_cache(
  async (): Promise<CategoryWithCount[]> => {
    const p = await payload()
    const { docs } = await p.find({ collection: 'categories', sort: 'order', limit: 100, depth: 0 })
    return Promise.all(
      docs.map(async (c) => {
        const where: Where = { and: [{ category: { equals: c.id } }, { active: { equals: true } }] }
        const [count, first] = await Promise.all([
          p.count({ collection: 'products', where }),
          p.find({ collection: 'products', where, limit: 1, depth: 1, sort: '-featured' }),
        ])
        return { ...c, count: count.totalDocs, cover: asMedia(first.docs[0]?.images?.[0]) }
      }),
    )
  },
  ['categories'],
  { tags: ['catalog'], revalidate: TTL },
)
export const getCategories = cache(loadCategories)

async function queryProducts(
  opts: {
    category?: number
    q?: string
    featured?: boolean
    limit?: number
  } = {},
) {
  const p = await payload()
  const and: Where[] = [{ active: { equals: true } }]
  if (opts.category) and.push({ category: { equals: opts.category } })
  if (opts.featured) and.push({ featured: { equals: true } })
  const { docs } = await p.find({
    collection: 'products',
    where: { and },
    sort: 'name',
    limit: opts.limit ?? 300,
    depth: 1,
  })
  return docs as Product[]
}

/** Minuscules et sans accents : « Médoc », « medoc » et « MÉDOC » deviennent identiques. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .toLowerCase()
}

/** Tous les mots saisis doivent figurer dans le nom, l'origine ou la description. */
function matches(p: Product, q: string): boolean {
  const hay = fold([p.name, p.origin, p.description].filter(Boolean).join(' '))
  return fold(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
}

const cachedProducts = unstable_cache(queryProducts, ['products'], {
  tags: ['catalog'],
  revalidate: TTL,
})

/**
 * La recherche se fait ici plutôt que dans la base : Postgres distingue « é » de « e ».
 * On filtre donc la liste en cache (sans clé de cache par saisie).
 */
export async function getProducts(opts: Parameters<typeof queryProducts>[0] = {}) {
  const { q, ...rest } = opts
  const list = await cachedProducts(rest)
  return q ? list.filter((p) => matches(p, q)) : list
}

const loadProduct = unstable_cache(
  async (slug: string) => {
    const p = await payload()
    const { docs } = await p.find({
      collection: 'products',
      where: { and: [{ slug: { equals: slug } }, { active: { equals: true } }] },
      limit: 1,
      depth: 2,
    })
    return (docs[0] as Product | undefined) ?? null
  },
  ['product'],
  { tags: ['catalog'], revalidate: TTL },
)
export const getProduct = cache(loadProduct)

export function asMedia(m: number | Media | null | undefined): Media | null {
  return m && typeof m === 'object' ? m : null
}

export function asCategory(c: number | Category | null | undefined): Category | null {
  return c && typeof c === 'object' ? c : null
}

export { imageUrl } from './media'
