/** Numéros d'appel saisis dans l'administration, nettoyés. */
export type Phone = { display: string; href: string }

export function phoneList(phones: { number?: string | null }[] | null | undefined): Phone[] {
  return (phones ?? [])
    .map((p) => (p.number ?? '').trim())
    .filter(Boolean)
    .map((display) => ({
      display,
      // « + » conservé s'il est saisi ; sinon les chiffres tels quels.
      href: `tel:${display.startsWith('+') ? '+' : ''}${display.replace(/\D/g, '')}`,
    }))
}

/**
 * Numéro WhatsApp (chiffres, indicatif inclus) mis en forme pour l'affichage.
 * Cameroun (237) et France (33) sont espacés ; tout autre pays est affiché tel quel, sans
 * regroupement hasardeux.
 */
export function formatIntl(raw: string): string {
  const d = (raw || '').replace(/\D/g, '')
  if (/^237\d{9}$/.test(d)) return d.replace(/^(237)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5 $6')
  if (/^33\d{9}$/.test(d)) return d.replace(/^(33)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5 $6')
  return d ? `+${d}` : ''
}
