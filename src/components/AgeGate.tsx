'use client'

import { useEffect, useRef, useState } from 'react'
import { Wordmark } from './Wordmark'

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Contrôle d'âge. Fenêtre obligatoire : Échap ne la ferme pas, mais le reste de la page est
 * rendu inerte et le focus reste prisonnier de la fenêtre. Le cookie est lu côté navigateur
 * (le layout n'utilise plus `cookies()`, ce qui permet de mettre les données en cache).
 */
export function AgeGate({ shopName }: { shopName: string }) {
  const [open, setOpen] = useState(true)
  const [refused, setRefused] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // Déjà confirmé : on ne montre rien.
  useEffect(() => {
    if (/(?:^|;\s*)age_ok=1/.test(document.cookie)) setOpen(false)
  }, [])

  // Pendant l'affichage : page inerte, défilement bloqué.
  useEffect(() => {
    if (!open) return
    const el = root.current
    const others = Array.from(document.body.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && n !== el && n.tagName !== 'SCRIPT',
    )
    others.forEach((n) => n.setAttribute('inert', ''))
    document.documentElement.style.overflow = 'hidden'
    return () => {
      others.forEach((n) => n.removeAttribute('inert'))
      document.documentElement.style.overflow = ''
    }
  }, [open])

  // Le focus va au premier bouton à chaque changement d'écran.
  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
  }, [open, refused])

  if (!open) return null

  const accept = () => {
    const secure = location.protocol === 'https:' ? '; secure' : ''
    document.cookie = `age_ok=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${secure}`
    document.documentElement.dataset.age = 'ok'
    setOpen(false)
  }

  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return
    const items = root.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
    if (!items?.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={root}
      className="agegate"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agegate-title"
      onKeyDown={trap}
    >
      <div className="agegate__card">
        <p className="agegate__shop">
          <Wordmark name={shopName} stacked />
        </p>
        {refused ? (
          <>
            <h2 id="agegate-title">Revenez plus tard</h2>
            <p>
              La vente d’alcool est réservée aux personnes majeures. Ce site n’est pas accessible
              avant 18 ans.
            </p>
            <div className="agegate__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setRefused(false)}>
                Je me suis trompé : revenir
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="agegate-title">Avez-vous 18 ans ou plus ?</h2>
            <p>Ce site présente des boissons alcoolisées. Leur vente est interdite aux mineurs.</p>
            <div className="agegate__actions">
              <button type="button" className="btn btn--wine" onClick={accept}>
                Oui, j’ai 18 ans ou plus
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setRefused(true)}>
                Non
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
