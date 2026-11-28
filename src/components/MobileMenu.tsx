'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('no-scroll', open)
  }, [open])
  return (
    <>
      <button
        type="button"
        className="menubtn"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
        <span className="menubtn__bars" aria-hidden="true" />
      </button>
      <nav
        id="mobile-menu"
        className={open ? 'mmenu is-open' : 'mmenu'}
        aria-label="Menu"
        hidden={!open}
      >
        {links.map((l, i) => (
          <Link key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties}>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  )
}
