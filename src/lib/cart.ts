'use client'

import { useSyncExternalStore } from 'react'

export type CartLine = {
  id: string
  name: string
  vintage?: string | null
  label: string
  price: number
  qty: number
  path: string
}

const KEY = 'wbt-cart'
const EMPTY: CartLine[] = []
let lines: CartLine[] | null = null
const listeners = new Set<() => void>()

function read(): CartLine[] {
  if (lines === null) {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      lines = Array.isArray(parsed) ? parsed : []
    } catch {
      lines = []
    }
  }
  return lines
}

function write(next: CartLine[]) {
  lines = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* stockage indisponible : le panier reste en mémoire */
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      lines = null
      cb()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export const clampQty = (n: number) => Math.min(99, Math.max(1, Math.round(n) || 1))

export function addLine(line: CartLine) {
  const cur = read()
  const i = cur.findIndex((l) => l.id === line.id)
  write(
    i < 0
      ? [...cur, { ...line, qty: clampQty(line.qty) }]
      : cur.map((l, j) =>
          j === i ? { ...l, price: line.price, qty: clampQty(l.qty + line.qty) } : l,
        ),
  )
}

export const setQty = (id: string, qty: number) =>
  write(read().map((l) => (l.id === id ? { ...l, qty: clampQty(qty) } : l)))

export const removeLine = (id: string) => write(read().filter((l) => l.id !== id))
export const clearCart = () => write([])

export const cartCount = (l: CartLine[]) => l.reduce((n, x) => n + x.qty, 0)
export const cartTotal = (l: CartLine[]) => l.reduce((n, x) => n + x.qty * x.price, 0)
