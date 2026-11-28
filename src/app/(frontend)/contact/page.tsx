import type { Metadata } from 'next'
import Link from 'next/link'
import { getSettings } from '@/lib/data'
import { waLink } from '@/lib/whatsapp'
import { WhatsAppIcon } from '@/components/WhatsAppIcon'
import { OpenNow } from '@/components/OpenNow'
import { shopTimezone } from '@/lib/site'
import { formatIntl, phoneList } from '@/lib/phone'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    title: 'Contact',
    description: `Contactez ${s.shopName} : WhatsApp, téléphone, adresse, horaires d’ouverture et zones de livraison.`,
  }
}

/** Pictogrammes au trait, 18 px, couleur héritée. */
function Icon({ d }: { d: string }) {
  return (
    <span className="ccard__icon" aria-hidden="true">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={d} />
      </svg>
    </span>
  )
}
const PIN =
  'M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z'
const CLOCK = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
const PHONE =
  'M6.6 3.5l2.4 5-1.9 1.5a11 11 0 0 0 5.3 5.3l1.5-1.9 5 2.4-.6 3a2 2 0 0 1-2 1.6A16 16 0 0 1 3 5.6a2 2 0 0 1 1.6-2l2-.1z'
const TRUCK =
  'M3 6h11v10H3zM14 10h4l3 3v3h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'

export default async function Contact() {
  const s = await getSettings()
  const pretty = formatIntl(s.whatsapp)
  const phones = phoneList(s.phones)
  return (
    <>
      <header className="phead">
        <div className="wrap phead__inner">
          <nav className="crumbs crumbs--light" aria-label="Fil d’Ariane">
            <Link href="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Contact</span>
          </nav>
          <h1>Contact</h1>
          <p>
            Le plus simple pour commander ou poser une question : WhatsApp. Nous répondons pendant
            les horaires d’ouverture.
          </p>
        </div>
      </header>

      <div className="wrap contact">
        <div className="contact__grid">
          <section className="ccard ccard--wa">
            <span className="ccard__icon" aria-hidden="true">
              <WhatsAppIcon />
            </span>
            <h2>WhatsApp</h2>
            <p className="contact__number">{pretty}</p>
            <a
              className="btn btn--wa"
              href={waLink(s.whatsapp, 'Bonjour, ')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Écrire sur WhatsApp
            </a>
          </section>

          {phones.length || s.email ? (
            <section className="ccard">
              <Icon d={PHONE} />
              <h2>{s.email ? 'Téléphone et e-mail' : 'Téléphone'}</h2>
              <ul className="ccard__lines">
                {phones.map((ph) => (
                  <li key={ph.href}>
                    <span>Numéro :</span>{' '}
                    <a className="link" href={ph.href}>
                      {ph.display}
                    </a>
                  </li>
                ))}
                {s.email ? (
                  <li>
                    <span>E-mail :</span>{' '}
                    <a className="link" href={`mailto:${s.email}`}>
                      {s.email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}

          <section className="ccard">
            <Icon d={PIN} />
            <h2>Adresse</h2>
            <p className="pre">{s.address}</p>
            {s.mapUrl ? (
              <p>
                <a className="link" href={s.mapUrl} target="_blank" rel="noopener noreferrer">
                  Ouvrir dans Google Maps
                </a>
              </p>
            ) : null}
          </section>

          {s.hours?.length ? (
            <section className="ccard">
              <Icon d={CLOCK} />
              <h2>Horaires</h2>
              <OpenNow hours={s.hours} timeZone={shopTimezone()} />
              <ul className="hours">
                {s.hours.map((h) => (
                  <li key={h.id}>
                    <span>{h.days}</span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="ccard ccard--wide" id="livraison">
            <Icon d={TRUCK} />
            <h2>Livraison</h2>
            {s.delivery?.length ? (
              <ul className="zones" aria-label="Zones de livraison">
                {s.delivery.map((d) => (
                  <li key={d.id} className="zone">
                    <span className="zone__name">{d.zone}</span>
                    <span className="zone__fee">{d.fee}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {s.deliveryNote ? <p className="ccard__note">{s.deliveryNote}</p> : null}
          </section>
        </div>

        {s.address ? (
          <section className="map" aria-labelledby="map-title">
            <h2 id="map-title" className="sr-only">
              Plan d’accès
            </h2>
            <iframe
              className="map__frame"
              title={`Plan : ${s.address.replace(/\n/g, ', ')}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(s.address.replace(/\n/g, ', '))}&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </section>
        ) : null}
      </div>
    </>
  )
}
