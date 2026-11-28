/** Adresse publique du site, sans « / » final. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}

/** Fuseau horaire de la boutique (pour l'indicateur « ouvert maintenant »). */
export function shopTimezone(): string {
  return process.env.SHOP_TIMEZONE || 'Africa/Douala'
}

/** Sérialise des données JSON-LD en neutralisant « < » pour l'injection dans <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
