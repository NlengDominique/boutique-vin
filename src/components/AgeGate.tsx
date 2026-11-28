'use client'

import { useEffect, useRef, useState } from 'react'
import { Wordmark } from './Wordmark'

export function AgeGate({ shopName }: { shopName: string }) {
  const [open, setOpen] = useState(true)
  const [refused, setRefused] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    ref.current?.focus()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  if (!open) return null

  const accept = () => {
    document.cookie = `age_ok=1; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`
    document.documentElement.style.overflow = ''
    setOpen(false)
  }

  return (
    <div className="agegate" role="dialog" aria-modal="true" aria-labelledby="agegate-title">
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
          </>
        ) : (
          <>
            <h2 id="agegate-title">Avez-vous 18 ans ou plus ?</h2>
            <p>Ce site présente des boissons alcoolisées. Leur vente est interdite aux mineurs.</p>
            <div className="agegate__actions">
              <button ref={ref} className="btn btn--wine" onClick={accept}>
                Oui, j’ai 18 ans ou plus
              </button>
              <button className="btn btn--ghost" onClick={() => setRefused(true)}>
                Non
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
