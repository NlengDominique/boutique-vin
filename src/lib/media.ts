import type { Media } from '@/payload-types'

/** Chemin relatif d'une photo (Payload peut renvoyer une URL absolue). */
export function imageUrl(
  m: Media | null | undefined,
  size?: 'thumb' | 'card' | 'large',
): string | null {
  if (!m) return null
  const u = (size && m.sizes?.[size]?.url) || m.url
  return u ? u.replace(/^https?:\/\/[^/]+/, '') : null
}
