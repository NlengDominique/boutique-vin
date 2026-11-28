'use client'

import { useEffect, useState } from 'react'
import { openNow, type HoursRow, type OpenState } from '@/lib/hours'

/** « Ouvert · jusqu'à 21 h » : calculé dans le navigateur, donc toujours à l'heure. */
export function OpenNow({ hours, timeZone }: { hours: HoursRow[]; timeZone: string }) {
  const [state, setState] = useState<OpenState | null>(null)
  useEffect(() => {
    const tick = () => setState(openNow(hours, timeZone))
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [hours, timeZone])
  if (!state) return null
  return (
    <p className={`opennow ${state.open ? 'opennow--open' : 'opennow--closed'}`} role="status">
      <span className="opennow__dot" aria-hidden="true" />
      {state.label}
    </p>
  )
}
