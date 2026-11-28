import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { CartPage } from '@/components/CartPage'

export const metadata: Metadata = { title: 'Panier', robots: { index: false } }

export default async function Panier() {
  const s = await getSettings()
  return (
    <>
      <header className="phead">
        <div className="wrap phead__inner">
          <h1>Votre panier</h1>
          <p>Vérifiez vos vins, puis envoyez la commande en une seule fois sur WhatsApp.</p>
        </div>
      </header>
      <div className="wrap cartwrap">
        <CartPage whatsapp={s.whatsapp} />
      </div>
    </>
  )
}
