import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap empty empty--page">
      <h1>Cette page n’existe pas</h1>
      <p>Le produit a peut-être été retiré de la carte</p>
      <Link className="btn btn--wine" href="/vins">
        Voir la carte
      </Link>
    </div>
  )
}
