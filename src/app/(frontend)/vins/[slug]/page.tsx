import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { asCategory, asMedia, getProduct, getProducts, getSettings, imageUrl } from '@/lib/data'
import { jsonLd, siteUrl } from '@/lib/site'
import { fcfa, offers } from '@/lib/format'
import { ProductCard } from '@/components/ProductCard'
import type { Media } from '@/payload-types'
import { Gallery } from '@/components/Gallery'
import { OrderPanel } from '@/components/OrderPanel'

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const p = await getProduct(slug)
  if (!p) return { title: 'Produit introuvable' }
  const img = imageUrl(asMedia(p.images?.[0]), 'large')
  const title = [p.name, p.vintage].filter(Boolean).join(' ')
  const cat = asCategory(p.category)?.name
  const from = offers(p)[0]
  // Sans description saisie, on fabrique une phrase unique plutôt que de répéter celle de l'accueil.
  const description =
    p.description?.replace(/\s+/g, ' ').trim().slice(0, 160) ||
    [
      `${title}${cat ? ` : ${cat.toLowerCase()}` : ''} en vente à Douala.`,
      from ? `${fcfa(from.price)}.` : '',
      'Livraison et paiement à la réception.',
    ]
      .filter(Boolean)
      .join(' ')
  return {
    title,
    description,
    alternates: { canonical: `/vins/${p.slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `/vins/${p.slug}`,
      images: img ? [img] : undefined,
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params
  const [p, s] = await Promise.all([getProduct(slug), getSettings()])
  if (!p) notFound()

  const category = asCategory(p.category)
  const images = (p.images ?? []).map(asMedia).filter(Boolean) as Media[]
  const site = siteUrl()
  const related = category
    ? (await getProducts({ category: category.id }))
        .filter((x) => x.id !== p.id && x.availability !== 'sold_out')
        .slice(0, 4)
    : []
  const avail = {
    in_stock: 'https://schema.org/InStock',
    on_order: 'https://schema.org/PreOrder',
    sold_out: 'https://schema.org/OutOfStock',
  }[p.availability ?? 'in_stock']
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: [p.name, p.vintage].filter(Boolean).join(' '),
    description:
      p.description ||
      `${[p.name, p.vintage].filter(Boolean).join(' ')}${category ? ` (${category.name})` : ''}`,
    sku: p.slug,
    category: category?.name,
    image: images.map((m) => `${site}${imageUrl(m, 'large') ?? ''}`),
    offers: offers(p).map((o) => ({
      '@type': 'Offer',
      name: o.label,
      price: o.price,
      priceCurrency: 'XAF',
      availability: avail,
      url: `${site}/vins/${p.slug}`,
    })),
  }
  const details = [
    ['Origine', p.origin],
    ['Millésime', p.vintage],
    ['Contenance', p.volume],
    ['Degré', p.abv ? `${String(p.abv).replace('.', ',')} % vol.` : null],
  ].filter(([, v]) => v) as [string, string][]

  return (
    <div className="product-page">
      <div className="wrap product">
        <nav className="crumbs" aria-label="Fil d’Ariane">
          <Link href="/vins">La cave</Link>
          {category ? (
            <>
              <span aria-hidden="true">/</span>
              <Link href={`/vins?categorie=${category.slug}`}>{category.name}</Link>
            </>
          ) : null}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>

        <div className="product__grid">
          <Gallery images={images} alt={p.name} soldOut={p.availability === 'sold_out'} />

          <div className="product__info">
            <h1 className="product__title">
              {p.name}
              {p.vintage ? <span className="product__vintage">{p.vintage}</span> : null}
            </h1>

            {details.length ? (
              <dl className="specs">
                {details.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {p.description ? <p className="product__desc">{p.description}</p> : null}

            <OrderPanel product={p} whatsapp={s.whatsapp} />
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="section related" aria-labelledby="related-title">
          <div className="wrap">
            <header className="shead">
              <h2 id="related-title">Dans la même catégorie</h2>
            </header>
            <div className="grid">
              {related.map((r) => (
                <ProductCard key={r.id} product={r} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
    </div>
  )
}
