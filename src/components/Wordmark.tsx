/**
 * Logo de la boutique : le nom seul, en capitales gravées (Cinzel), avec un filet d'or.
 * « stacked » met le dernier mot sous les autres (pied de page, contrôle de l'âge).
 */
export function Wordmark({ name, stacked }: { name: string; stacked?: boolean }) {
  if (!stacked) return <span className="wordmark">{name}</span>
  const words = name.trim().split(/\s+/)
  const last = words.length > 1 ? words.pop() : null
  return (
    <span className="wordmark wordmark--stacked" aria-label={name}>
      <span className="wordmark__top" aria-hidden="true">
        {words.join(' ')}
      </span>
      {last ? (
        <>
          <span className="wordmark__rule" aria-hidden="true" />
          <span className="wordmark__bottom" aria-hidden="true">
            {last}
          </span>
        </>
      ) : null}
    </span>
  )
}
