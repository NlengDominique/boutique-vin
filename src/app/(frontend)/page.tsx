import Image from 'next/image'
import Link from 'next/link'
import { asMedia, getCategories, getProducts, getSettings, imageUrl } from '@/lib/data'
import { jsonLd, siteUrl } from '@/lib/site'
import { phoneList } from '@/lib/phone'
import { waLink } from '@/lib/whatsapp'
import { WhatsAppIcon } from '@/components/WhatsAppIcon'
import { ProductCard } from '@/components/ProductCard'
import { Carousel } from '@/components/Carousel'

export default async function Home() {
  const [s, allCategories, featured] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ featured: true, limit: 12 }),
  ])
  // Les catégories sans produit actif ne s'affichent pas sur l'accueil.
  const categories = allCategories.filter((c) => c.count > 0)
  // Uniquement les produits cochés « Mis en avant » : la section se masque s'il n'y en a aucun.
  const selection = featured
  const photo = asMedia(s.heroImage)
  // Photo d'origine (redimensionnée à 1800 px) : les formats « card » et « large » ajoutent des marges crème.
  const photoSrc = imageUrl(photo)
  const phones = phoneList(s.phones)
  const events = (s.events ?? []).filter((e) => e.name)
  const showEvents = s.eventsEnabled !== false && events.length > 0
  const store = {
    '@context': 'https://schema.org',
    '@type': 'LiquorStore',
    name: s.shopName,
    url: siteUrl(),
    description: s.intro ?? undefined,
    image: `${siteUrl()}/brand/og.png`,
    telephone: phones[0]?.display,
    email: s.email || undefined,
    address: s.address
      ? { '@type': 'PostalAddress', streetAddress: s.address.replace(/\n/g, ', ') }
      : undefined,
    hasMap: s.mapUrl || undefined,
    priceRange: 'FCFA',
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(store) }} />
      <section className={photoSrc ? 'hero hero--photo' : 'hero'} aria-labelledby="hero-title">
        {photoSrc ? (
          <Image
            className="hero__photo"
            src={photoSrc}
            alt={photo?.alt || ''}
            fill
            priority
            sizes="100vw"
          />
        ) : null}
        <div className="wrap hero__inner">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              <span className="line">C’est l’heure</span>
              <span className="line">d’un grand vin</span>
            </h1>
            <p className="hero__lead">{s.intro}</p>
            <div className="hero__actions">
              <Link className="btn btn--gold" href="/vins">
                Découvrir la cave
              </Link>
              <a
                className="btn btn--wa"
                href={waLink(s.whatsapp, 'Bonjour, ')}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                Nous contacter sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {selection.length ? (
        <section className="section paper" aria-labelledby="sel-title">
          <div className="wrap">
            <Carousel
              label="Les incontournables"
              title="Les incontournables"
              titleId="sel-title"
              action={
                <Link href="/vins" className="link">
                  Toute la cave
                </Link>
              }
            >
              {selection.map((p, i) => (
                <div className="carousel__item" key={p.id}>
                  <ProductCard product={p} priority={i < 2} />
                </div>
              ))}
            </Carousel>
          </div>
        </section>
      ) : null}

      {categories.length ? (
        <section className="cellar" aria-labelledby="cellar-title">
          <div className="wrap cellar__inner">
            <header className="shead shead--light">
              <h2 id="cellar-title">La cave</h2>
              <p>Choisissez une catégorie pour parcourir la cave.</p>
            </header>
            <ul className="cellar__list">
              {categories.map((c, i) => (
                <li key={c.id} style={{ '--d': `${i * 50}ms` } as React.CSSProperties}>
                  <Link href={`/vins?categorie=${c.slug}`} className="crow">
                    <span className="crow__text">
                      <span className="crow__name">{c.name}</span>
                      {c.description ? <span className="crow__desc">{c.description}</span> : null}
                    </span>
                    <span className="crow__rule" aria-hidden="true" />
                    <svg
                      className="crow__arrow"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        d="M9 5l7 7-7 7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {showEvents ? (
        <section className="section events" aria-labelledby="events-title">
          <div className="wrap events__inner">
            <div className="events__intro">
              <header className="shead">
                <h2 id="events-title">{s.eventsTitle || 'Vos cérémonies, notre cave'}</h2>
                {s.eventsIntro ? <p>{s.eventsIntro}</p> : null}
              </header>
              <div className="events__actions">
                <a
                  className="btn btn--wa"
                  href={waLink(
                    s.whatsapp,
                    'Bonjour, j’organise une cérémonie et je souhaite des conseils et un devis pour les boissons.\n\nType d’événement : \nNombre d’invités : \nDate : \nLieu de livraison : ',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon />
                  {s.eventsCta || 'Demander un devis sur WhatsApp'}
                </a>
                {phones[0] ? (
                  <a className="link" href={phones[0].href}>
                    ou appelez le {phones[0].display}
                  </a>
                ) : null}
              </div>
            </div>
            <ul className="events__list">
              {events.map((e) => (
                <li key={e.id} className="events__item">
                  <h3>{e.name}</h3>
                  {e.text ? <p>{e.text}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="section wa-band" aria-labelledby="wa-title">
        <div className="wrap wa-band__inner">
          <div>
            <h2 id="wa-title">Une question sur un vin ?</h2>
            <p>
              Écrivez-nous sur WhatsApp : nous vous conseillons, confirmons la disponibilité et
              organisons la livraison. Paiement à la livraison.
            </p>
          </div>
          <a
            className="btn btn--wa"
            href={waLink(s.whatsapp, 'Bonjour, ')}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon />
            Écrire sur WhatsApp
          </a>
        </div>
      </section>
    </>
  )
}
