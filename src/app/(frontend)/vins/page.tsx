import type { Metadata } from 'next'
import Link from 'next/link'
import { getCategories, getProducts } from '@/lib/data'
import { ProductCard } from '@/components/ProductCard'
import type { Product } from '@/payload-types'

type Search = Promise<{
  categorie?: string
  q?: string
  tri?: string
  pmin?: string
  pmax?: string
  origine?: string
  page?: string
}>

const PAGE_SIZE = 24
const SORTS = {
  nom: 'Nom (A → Z)',
  'prix-asc': 'Prix croissant',
  'prix-desc': 'Prix décroissant',
} as const
type Sort = keyof typeof SORTS

/** Prix de référence d'un produit : l'unité, ou le prix de la bouteille au carton. */
function refPrice(p: Product): number {
  if (typeof p.price === 'number' && p.sale !== 'case') return p.price
  if (typeof p.casePrice === 'number') return p.casePrice / (p.caseUnits || 6)
  return Number.POSITIVE_INFINITY
}

const num = (v?: string) => {
  const n = Number(v)
  return v && Number.isFinite(n) && n >= 0 ? n : undefined
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Search
}): Promise<Metadata> {
  const sp = await searchParams
  const categories = await getCategories()
  const current = categories.find((c) => c.slug === sp.categorie)
  const filtered = !!(
    sp.q ||
    sp.tri ||
    sp.pmin ||
    sp.pmax ||
    sp.origine ||
    (sp.page && sp.page !== '1')
  )
  return {
    title: current ? current.name : 'La cave',
    description:
      current?.description ?? 'Vins, champagnes et liqueurs de la boutique, livrés chez vous.',
    alternates: { canonical: current ? `/vins?categorie=${current.slug}` : '/vins' },
    robots: filtered ? { index: false, follow: true } : undefined,
  }
}

export default async function Catalogue({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams
  const categories = await getCategories()
  const current = categories.find((c) => c.slug === sp.categorie)
  const query = sp.q?.trim().slice(0, 80) || undefined
  const all = await getProducts({ category: current?.id, q: query })

  const sort: Sort = sp.tri && sp.tri in SORTS ? (sp.tri as Sort) : 'nom'
  const pmin = num(sp.pmin)
  const pmax = num(sp.pmax)
  const origins = [...new Set(all.map((p) => p.origin).filter(Boolean) as string[])].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  )
  const origin = sp.origine && origins.includes(sp.origine) ? sp.origine : undefined

  let products = all.filter(
    (p) =>
      (!origin || p.origin === origin) &&
      (pmin === undefined || refPrice(p) >= pmin) &&
      (pmax === undefined || refPrice(p) <= pmax),
  )
  if (sort !== 'nom') {
    const dir = sort === 'prix-asc' ? 1 : -1
    products = [...products].sort((a, b) => {
      const [x, y] = [refPrice(a), refPrice(b)]
      if (x === y) return a.name.localeCompare(b.name, 'fr')
      return (x - y) * dir
    })
  }

  const pages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))
  const page = Math.min(pages, Math.max(1, Math.floor(num(sp.page) ?? 1)))
  const shown = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const state = {
    categorie: current?.slug ?? undefined,
    q: query,
    tri: sort === 'nom' ? undefined : sort,
    pmin: pmin?.toString(),
    pmax: pmax?.toString(),
    origine: origin,
    page: undefined as string | undefined,
  }
  const keep = (extra: Partial<typeof state>) => {
    const p = new URLSearchParams()
    for (const [k, v] of Object.entries({ ...state, ...extra })) if (v) p.set(k, v)
    const s = p.toString()
    return s ? `/vins?${s}` : '/vins'
  }
  const refined = !!(sort !== 'nom' || pmin !== undefined || pmax !== undefined || origin)

  const title = current?.name ?? 'La cave'
  const lead = current?.description ?? 'Vins, champagnes et liqueurs de la boutique'
  const total = categories.reduce((n, c) => n + c.count, 0)

  return (
    <>
      <header className="phead">
        <div className="wrap phead__inner">
          <nav className="crumbs crumbs--light" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            {current ? (
              <>
                <Link href="/vins">La cave</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{current.name}</span>
              </>
            ) : (
              <span aria-current="page">La cave</span>
            )}
          </nav>
          <h1>{title}</h1>
          <p>{lead}</p>
          <form className="search" role="search" action="/vins">
            {current ? <input type="hidden" name="categorie" value={current.slug ?? ''} /> : null}
            <label htmlFor="q" className="sr-only">
              Rechercher un produit
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Nom, région ou cépage"
            />
            <button className="btn btn--gold search__btn" type="submit">
              <svg
                className="search__icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  cx="10.5"
                  cy="10.5"
                  r="6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M15.5 15.5L21 21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="search__label">Rechercher</span>
            </button>
          </form>
        </div>
      </header>

      <div className="wrap catalogue">
        <div className="catalogue__bar">
          <nav className="filters" aria-label="Catégories">
            <Link
              href={keep({ categorie: undefined })}
              aria-current={!current ? 'page' : undefined}
            >
              Tout <span>{total}</span>
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={keep({ categorie: c.slug ?? undefined })}
                aria-current={current?.id === c.id ? 'page' : undefined}
              >
                {c.name} <span>{c.count}</span>
              </Link>
            ))}
          </nav>
        </div>

        <form className="refine" action="/vins" aria-label="Trier et filtrer">
          {current ? <input type="hidden" name="categorie" value={current.slug ?? ''} /> : null}
          {query ? <input type="hidden" name="q" value={query} /> : null}
          <label className="refine__field">
            <span>Trier par</span>
            <select name="tri" defaultValue={sort}>
              {Object.entries(SORTS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          {origins.length > 1 ? (
            <label className="refine__field">
              <span>Origine</span>
              <select name="origine" defaultValue={origin ?? ''}>
                <option value="">Toutes</option>
                {origins.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="refine__field refine__field--price">
            <span>Prix min. (FCFA)</span>
            <input
              name="pmin"
              type="number"
              inputMode="numeric"
              min={0}
              step={500}
              defaultValue={pmin}
            />
          </label>
          <label className="refine__field refine__field--price">
            <span>Prix max. (FCFA)</span>
            <input
              name="pmax"
              type="number"
              inputMode="numeric"
              min={0}
              step={500}
              defaultValue={pmax}
            />
          </label>
          <div className="refine__actions">
            <button type="submit" className="btn btn--wine">
              Appliquer
            </button>
            {refined ? (
              <Link
                className="link"
                href={keep({
                  tri: undefined,
                  pmin: undefined,
                  pmax: undefined,
                  origine: undefined,
                })}
              >
                Réinitialiser
              </Link>
            ) : null}
          </div>
        </form>

        <p className="results" role="status">
          {products.length} produit{products.length > 1 ? 's' : ''}
          {query ? <> pour « {query} »</> : null}
          {pages > 1 ? (
            <>
              {' '}
              · page {page} sur {pages}
            </>
          ) : null}
          {query ? (
            <>
              {' '}
              <Link className="link" href={keep({ q: undefined })}>
                Effacer la recherche
              </Link>
            </>
          ) : null}
        </p>

        {shown.length ? (
          <div className="grid">
            {shown.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>
              {query
                ? `Aucun produit ne correspond à « ${query} ». Essayez un autre mot, ou parcourez toute la cave.`
                : 'Aucun produit ne correspond à ces filtres pour le moment.'}
            </p>
            <Link className="btn btn--wine" href="/vins">
              Voir toute la cave
            </Link>
          </div>
        )}

        {pages > 1 ? (
          <nav className="pager" aria-label="Pagination">
            {page > 1 ? (
              <Link
                className="btn btn--wa-outline"
                href={keep({ page: String(page - 1) })}
                rel="prev"
              >
                ← Précédent
              </Link>
            ) : (
              <span />
            )}
            <span className="pager__info">
              Page {page} / {pages}
            </span>
            {page < pages ? (
              <Link
                className="btn btn--wa-outline"
                href={keep({ page: String(page + 1) })}
                rel="next"
              >
                Suivant →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </div>
    </>
  )
}
