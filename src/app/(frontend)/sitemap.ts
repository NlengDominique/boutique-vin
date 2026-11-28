import type { MetadataRoute } from 'next'
import { getCategories, getProducts } from '@/lib/data'
import { siteUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [categories, products] = await Promise.all([getCategories(), getProducts()])
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/vins`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/contact`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/mentions-legales`, changeFrequency: 'yearly', priority: 0.1 },
    ...categories
      .filter((c) => c.slug && c.count)
      .map((c) => ({
        url: `${base}/vins?categorie=${c.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ...products.map((p) => ({
      url: `${base}/vins/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ]
}
