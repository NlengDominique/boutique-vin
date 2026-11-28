import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/cinzel/wght.css'
import '@fontsource-variable/karla/wght.css'
import './styles.css'
import { getSettings } from '@/lib/data'
import { waLink } from '@/lib/whatsapp'
import { AgeGate } from '@/components/AgeGate'
import { WhatsAppIcon } from '@/components/WhatsAppIcon'
import { MobileMenu } from '@/components/MobileMenu'
import { Wordmark } from '@/components/Wordmark'
import { RevealObserver } from '@/components/RevealObserver'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
      : undefined,
    title: {
      default: s.tagline ? `${s.shopName} — ${s.tagline}` : s.shopName,
      template: `%s — ${s.shopName}`,
    },
    description: s.intro ?? undefined,
    openGraph: {
      siteName: s.shopName,
      locale: 'fr_FR',
      type: 'website',
      images: ['/brand/og.png'],
    },
    icons: { icon: '/icon.png', apple: '/apple-icon.png' },
  }
}

export const viewport: Viewport = { themeColor: '#22080F' }

const links = [
  { href: '/vins', label: 'La cave' },
  { href: '/contact', label: 'Contact' },
]

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [s, jar] = await Promise.all([getSettings(), cookies()])
  const ageOk = jar.get('age_ok')?.value === '1'

  return (
    <html lang="fr">
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <header className="site-header">
          <div className="wrap site-header__inner">
            <Link href="/" className="brand" aria-label={`${s.shopName}, accueil`}>
              <Wordmark name={s.shopName} />
            </Link>
            <nav aria-label="Navigation principale" className="site-nav">
              <Link href="/vins">La cave</Link>
              <Link href="/contact">Contact</Link>
            </nav>
            <div className="site-header__tools">
              <a
                className="wabtn"
                href={waLink(s.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Écrire sur WhatsApp"
              >
                <WhatsAppIcon size={18} />
                <span className="wabtn__label">WhatsApp</span>
              </a>
              <MobileMenu links={links} />
            </div>
          </div>
        </header>

        <main id="contenu">{children}</main>

        <a
          className="wa-float"
          href={waLink(s.whatsapp, 'Bonjour, ')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Écrire sur WhatsApp"
        >
          <WhatsAppIcon size={26} />
        </a>

        <footer className="site-footer">
          <div className="wrap site-footer__grid">
            <div className="site-footer__brand">
              <Wordmark name={s.shopName} stacked />
              {s.tagline ? <p className="site-footer__tagline">{s.tagline}</p> : null}
            </div>
            <div>
              <h2>La cave</h2>
              <ul className="flinks">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Nous trouver</h2>
              <p className="pre">{s.address}</p>
              <ul className="fcontact">
                {s.mapUrl ? (
                  <li>
                    <a href={s.mapUrl} target="_blank" rel="noopener noreferrer">
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="12"
                          cy="10"
                          r="2.3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </svg>
                      Voir sur la carte
                    </a>
                  </li>
                ) : null}
                {s.phone ? (
                  <li>
                    <a href={`tel:+${s.phone.replace(/\D/g, '')}`}>
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M6.6 3.5l2.4 5-1.9 1.5a11 11 0 0 0 5.3 5.3l1.5-1.9 5 2.4-.6 3a2 2 0 0 1-2 1.6A16 16 0 0 1 3 5.6a2 2 0 0 1 1.6-2l2-.1z"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                      {s.phone}
                    </a>
                  </li>
                ) : null}
                <li>
                  <a
                    className="flink-wa"
                    href={waLink(s.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon size={16} /> WhatsApp
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2>Horaires</h2>
              <ul className="hours">
                {s.hours?.map((h) => (
                  <li key={h.id}>
                    <span>{h.days}</span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="wrap site-footer__legal">
            <p>
              L’abus d’alcool est dangereux pour la santé. À consommer avec modération. Vente
              interdite aux mineurs de moins de 18 ans.
            </p>
            <p className="site-footer__copy">
              <span>
                © {new Date().getFullYear()} {s.legalOwner || s.shopName}
              </span>
              <Link href="/mentions-legales">Mentions légales</Link>
            </p>
          </div>
        </footer>

        <RevealObserver />
        {ageOk ? null : <AgeGate shopName={s.shopName} />}
      </body>
    </html>
  )
}
