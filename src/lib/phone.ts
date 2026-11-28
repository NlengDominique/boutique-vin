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
