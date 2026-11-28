'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type CarouselProps = {
  children: React.ReactNode
  label: string
  /** Si fourni, le titre et les flèches partagent la même ligne. */
  title?: string
  titleId?: string
  /** Lien affiché à côté des flèches (ex. « Toute la cave »). */
  action?: React.ReactNode
}

export function Carousel({ children, label, title, titleId, action }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const t = track.current
    if (!t) return
    setEdges({ start: t.scrollLeft < 8, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    update()
    const t = track.current
    t?.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      t?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const go = (dir: 1 | -1) => {
    const t = track.current
    if (!t) return
    t.scrollBy({ left: dir * t.clientWidth * 0.85, behavior: 'smooth' })
  }

  const nav = (
    <div className="carousel__nav">
      <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label="Précédent">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label="Suivant">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </div>
  )

  const classes = [
    'carousel',
    title ? 'carousel--titled' : '',
    !edges.start ? 'has-prev' : '',
    !edges.end ? 'has-next' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="region" aria-label={label}>
      {title ? (
        <header className="shead shead--row shead--tools">
          <h2 id={titleId}>{title}</h2>
          <div className="shead__tools">
            {action}
            {nav}
          </div>
        </header>
      ) : null}
      <div className="carousel__track" ref={track}>
        {children}
      </div>
      {title ? null : nav}
    </div>
  )
}
