/**
 * Invalide le cache des données du site quand le contenu change dans l'administration.
 * Sans effet (et sans erreur) hors d'une requête Next.js : seed, migrations, scripts.
 */
export async function bust(...tags: string[]) {
  try {
    const { revalidateTag } = await import('next/cache')
    for (const t of tags) revalidateTag(t, { expire: 0 })
  } catch {
    /* hors contexte Next.js */
  }
}

export const revalidateHooks = (...tags: string[]) => ({
  afterChange: [
    async () => {
      await bust(...tags)
    },
  ],
  afterDelete: [
    async () => {
      await bust(...tags)
    },
  ],
})
