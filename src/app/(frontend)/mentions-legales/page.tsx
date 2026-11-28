import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'

export const metadata: Metadata = { title: 'Mentions légales' }

export default async function Legal() {
  const s = await getSettings()
  return (
    <div className="wrap prose">
      <h1>Mentions légales</h1>
      <h2>Éditeur du site</h2>
      <p>
        {s.legalOwner || s.shopName}
        {s.legalId ? (
          <>
            <br />
            {s.legalId}
          </>
        ) : null}
      </p>
      <p className="pre">{s.address}</p>
      <h2>Vente d’alcool</h2>
      <p>
        La vente de boissons alcoolisées est interdite aux mineurs de moins de 18 ans. En passant
        commande, vous confirmez être majeur. Une pièce d’identité peut être demandée à la
        livraison.
      </p>
      <p>L’abus d’alcool est dangereux pour la santé. À consommer avec modération.</p>
      <h2>Commandes et paiement</h2>
      <p>
        Le site présente les produits et leurs prix à titre indicatif. Les commandes sont passées et
        confirmées sur WhatsApp. Le paiement s’effectue à la livraison, selon les modalités
        convenues avec la boutique.
      </p>
      <h2>Données personnelles</h2>
      <p>
        Le site ne collecte aucune donnée personnelle et n’utilise qu’un cookie technique pour
        mémoriser la confirmation de votre âge. Les messages envoyés sur WhatsApp ne servent qu’au
        traitement de votre commande.
      </p>
      {s.legalExtra ? <p className="pre">{s.legalExtra}</p> : null}
    </div>
  )
}
