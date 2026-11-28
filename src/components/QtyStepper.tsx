'use client'

import { clampQty } from '@/lib/cart'

export function QtyStepper({
  value,
  onChange,
  label,
}: {
  value: number
  onChange: (n: number) => void
  label: string
}) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(clampQty(value - 1))}
        disabled={value <= 1}
        aria-label="Moins"
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={99}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(clampQty(Number(e.target.value)))}
      />
      <button
        type="button"
        onClick={() => onChange(clampQty(value + 1))}
        disabled={value >= 99}
        aria-label="Plus"
      >
        +
      </button>
    </div>
  )
}
