'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Phone } from '@/lib/phone'
import { WhatsAppIcon } from './WhatsAppIcon'

const PhoneIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M6.6 3.5l2.4 5-1.9 1.5a11 11 0 0 0 5.3 5.3l1.5-1.9 5 2.4-.6 3a2 2 0 0 1-2 1.6A16 16 0 0 1 3 5.6a2 2 0 0 1 1.6-2l2-.1z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
)

/**
 * Boutons flottants : WhatsApp, puis l'appel juste en dessous. Un seul numéro : l'appel est direct ;
 * plusieurs : une petite liste. Masqués sur la fiche produit et le panier (bouton de commande).
 */
export function FloatingContact({ whatsappHref, phones }: { whatsappHref: string; phones: Phone[] }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
    }
  }, [open])

  if (path.startsWith('/vins/') || path.startsWith('/panier')) return null

  return (
    <div className="fab">
      <a
        className="wa-float"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Écrire sur WhatsApp"
      >
        <WhatsAppIcon size={26} />
      </a>
      {phones.length === 1 ? (
        <a className="call-float" href={phones[0].href} aria-label={`Appeler le ${phones[0].display}`}>
          <PhoneIcon />
        </a>
      ) : phones.length > 1 ? (
        <div className="call-wrap" ref={box}>
          <button
            ref={trigger}
            type="button"
            className="call-float"
            aria-label="Appeler la boutique"
            aria-expanded={open}
            aria-controls="call-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <PhoneIcon />
          </button>
          {open ? (
            <ul id="call-menu" className="call-menu" aria-label="Numéros à appeler">
              {phones.map((p) => (
                <li key={p.href}>
                  <a href={p.href}>{p.display}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
