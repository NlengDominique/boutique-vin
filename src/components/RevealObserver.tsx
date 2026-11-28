'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** Blocs qui apparaissent en douceur quand ils arrivent à l'écran. */
const TARGETS = [
  '.shead',
  '.carousel__item',
  '.cellar__list li',
  '.events__item',
  '.events__actions',
  '.wa-band__inner',
  '.grid > .card',
  '.ccard',
  '.map',
]

/**
 * Fondu et légère montée des blocs au défilement, une seule fois chacun.
 * Sans JavaScript, ou avec « réduire les animations », tout reste visible.
 */
export function RevealObserver() {
  const pathname = usePathname()
  useEffect(() => {
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    )
      return
    // Les blocs déjà visibles au chargement restent affichés : pas de disparition puis réapparition.
    const vh = window.innerHeight
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS.join(','))).filter(
      (el) => !el.classList.contains('is-in') && el.getBoundingClientRect().top > vh * 0.92,
    )
    // Petit décalage entre voisins d'une même rangée, plafonné.
    for (const el of els) {
      const i = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0
      el.style.setProperty('--d', `${Math.min(i % 4, 4) * 70}ms`)
      el.dataset.reveal = ''
    }
    document.documentElement.classList.add('reveal')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pathname])
  return null
}
