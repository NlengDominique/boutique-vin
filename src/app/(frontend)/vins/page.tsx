import type { Metadata } from 'next'
import Link from 'next/link'
import { getCategories, getProducts } from '@/lib/data'
import { ProductCard } from '@/components/ProductCard'

export const metadata: Metadata = { title: 'La cave' }

type Search = Promise<{ categorie?: string; q?: string }>

export default async function Catalogue({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams
  const categories = await getCategories()
  const current = categories.find((c) => c.slug === sp.categorie)
  const query = sp.q?.trim().slice(0, 80) || undefined
  const products = await getProducts({ category: current?.id, q: query })

  const keep = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const base = { categorie: current?.slug ?? undefined, q: query }
    for (const [k, v] of Object.entries({ ...base, ...extra })) if (v) p.set(k, v)
    const s = p.toString()
    return s ? `/vins?${s}` : '/vins'
  }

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
            <span>La cave</span>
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

        <p className="results">
          {products.length} produit{products.length > 1 ? 's' : ''}
          {query ? <> pour « {query} »</> : null}
          {query ? (
            <>
              {' '}
              <Link className="link" href={current ? `/vins?categorie=${current.slug}` : '/vins'}>
                Effacer la recherche
              </Link>
            </>
          ) : null}
        </p>

        {products.length ? (
          <div className="grid">
            {products.map((p, i) => (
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
      </div>
    </>
  )
}
