'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLElement>(null)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('no-scroll', open)
    if (!open) return
    menu.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      } else if (e.key === 'Tab') {
        // Le focus reste entre le bouton et les liens du menu.
        const items: HTMLElement[] = [
          ...(button.current ? [button.current] : []),
          ...Array.from(menu.current?.querySelectorAll<HTMLElement>('a') ?? []),
        ]
        const first = items[0]
        const last = items[items.length - 1]
        if (!first || !last) return
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        ref={button}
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
        ref={menu}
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
