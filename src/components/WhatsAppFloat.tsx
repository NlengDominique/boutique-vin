'use client'

import { usePathname } from 'next/navigation'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Bouton flottant : masqué là où il gênerait déjà un bouton de commande (fiche produit, panier). */
export function WhatsAppFloat({ href }: { href: string }) {
  const path = usePathname()
  if (path.startsWith('/vins/') || path.startsWith('/panier')) return null
  return (
    <a
      className="wa-float"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire sur WhatsApp"
    >
      <WhatsAppIcon size={26} />
    </a>
  )
}
