import type { Payload } from 'payload'

async function shopName(payload?: Payload): Promise<string> {
  try {
    if (!payload) return 'Administration'
    const s = await payload.findGlobal({ slug: 'settings', depth: 0 })
    return s?.shopName || 'Administration'
  } catch {
    return 'Administration'
  }
}

const engraved = {
  fontFamily: 'Georgia, "Times New Roman", serif',
  textTransform: 'uppercase' as const,
  color: '#6a1628',
}

/** Logo de la page de connexion : le nom de la boutique, comme sur le site. */
export async function Logo({ payload }: { payload?: Payload }) {
  const name = await shopName(payload)
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ ...engraved, fontSize: 26, letterSpacing: '0.08em', lineHeight: 1.2 }}>
        {name}
      </div>
      <div style={{ width: 64, height: 1, background: '#c9a55a', margin: '12px auto' }} />
      <div style={{ fontSize: 14, opacity: 0.65 }}>Espace de gestion de la boutique</div>
    </div>
  )
}

/** Icône de la navigation : l'initiale de la boutique. */
export async function Icon({ payload }: { payload?: Payload }) {
  const name = await shopName(payload)
  return (
    <span
      aria-label={name}
      style={{
        ...engraved,
        display: 'grid',
        placeItems: 'center',
        width: 32,
        height: 32,
        borderRadius: 6,
        background: '#22080f',
        color: '#e3cb8f',
        fontSize: 18,
      }}
    >
      {name.trim().charAt(0)}
    </span>
  )
}
