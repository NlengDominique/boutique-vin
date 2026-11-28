import 'server-only'
import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { Category, Media, Product, Setting } from '@/payload-types'

export const payload = cache(async () => getPayload({ config }))

export const getSettings = cache(async (): Promise<Setting> => {
  const p = await payload()
  return p.findGlobal({ slug: 'settings', depth: 1 })
})

export type CategoryWithCount = Category & { count: number; cover: Media | null }

export const getCategories = cache(async (): Promise<CategoryWithCount[]> => {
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
})

export async function getProducts(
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
  if (opts.q) {
    and.push({
      or: [
        { name: { like: opts.q } },
        { origin: { like: opts.q } },
        { description: { like: opts.q } },
      ],
    })
  }
  const { docs } = await p.find({
    collection: 'products',
    where: { and },
    sort: 'name',
    limit: opts.limit ?? 300,
    depth: 1,
  })
  return docs as Product[]
}

export async function getProduct(slug: string) {
  const p = await payload()
  const { docs } = await p.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { active: { equals: true } }] },
    limit: 1,
    depth: 2,
  })
  return (docs[0] as Product | undefined) ?? null
}

export function asMedia(m: number | Media | null | undefined): Media | null {
  return m && typeof m === 'object' ? m : null
}

export function asCategory(c: number | Category | null | undefined): Category | null {
  return c && typeof c === 'object' ? c : null
}

export { imageUrl } from './media'
