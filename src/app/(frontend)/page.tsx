import Image from 'next/image'
import Link from 'next/link'
import { asMedia, getCategories, getProducts, getSettings, imageUrl } from '@/lib/data'
import { jsonLd, shopTimezone, siteUrl } from '@/lib/site'
import { OpenNow } from '@/components/OpenNow'
import { phoneList } from '@/lib/phone'
import { waLink } from '@/lib/whatsapp'
import { WhatsAppIcon } from '@/components/WhatsAppIcon'
import { ProductCard } from '@/components/ProductCard'
import { Carousel } from '@/components/Carousel'

export default async function Home() {
  const [s, categories, featured] = await Promise.all([
    getSettings(),
    getCategories(),
    getProducts({ featured: true, limit: 12 }),
  ])
  const selection = featured.length ? featured : await getProducts({ limit: 12 })
  const photo = asMedia(s.heroImage)
  // Photo d'origine (redimensionnée à 1800 px) : les formats « card » et « large » ajoutent des marges crème.
  const photoSrc = imageUrl(photo)
  // Première phrase des conditions de livraison saisies dans l'admin (ex. « Livraison le jour même… »).
  const delivery =
    s.deliveryNote?.split(/(?<=[.!])\s/)[0]?.replace(/\.$/, '').trim() || 'Livraison à domicile'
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
                className="btn btn--ghost-light btn--hero-wa"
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
        <div className="hero__trust">
          <ul className="wrap hero__trust-list" aria-label="Nos engagements">
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{delivery}</span>
            </li>
            <li>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M3 7h18v12H3zM3 7l2-3h14l2 3M16 13h2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Paiement à la livraison</span>
            </li>
            {s.hours?.length ? (
              <li>
                <OpenNow hours={s.hours} timeZone={shopTimezone()} />
              </li>
            ) : null}
          </ul>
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
              <p>
                {categories.reduce((n, c) => n + c.count, 0)} références, classées par catégorie
              </p>
            </header>
            <ul className="cellar__list">
              {categories.map((c, i) => {
                const thumb = imageUrl(c.cover, 'thumb') ?? imageUrl(c.cover, 'card')
                return (
                  <li key={c.id} style={{ '--d': `${i * 50}ms` } as React.CSSProperties}>
                    <Link href={`/vins?categorie=${c.slug}`} className="crow">
                      <span className="crow__name">{c.name}</span>
                      <span className="crow__rule" aria-hidden="true" />
                      {thumb ? (
                        <img
                          className="crow__thumb"
                          src={thumb}
                          alt=""
                          width={44}
                          height={56}
                          loading="lazy"
                        />
                      ) : null}
                      <span
                        className="crow__count"
                        aria-label={`${c.count} référence${c.count > 1 ? 's' : ''}`}
                      >
                        {c.count}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {showEvents ? (
        <section className="section events" aria-labelledby="events-title">
          <div className="wrap">
            <header className="shead">
              <h2 id="events-title">{s.eventsTitle || 'Vos cérémonies, notre cave'}</h2>
              {s.eventsIntro ? <p>{s.eventsIntro}</p> : null}
            </header>
            <ul className="events__list">
              {events.map((e) => (
                <li key={e.id} className="events__item">
                  <h3>{e.name}</h3>
                  {e.text ? <p>{e.text}</p> : null}
                </li>
              ))}
            </ul>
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
