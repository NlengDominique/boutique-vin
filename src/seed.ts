/**
 * Données de démonstration : catégories, produits, photos dessinées, réglages.
 *   npm run seed            → ajoute les données si la base est vide
 *   SEED_RESET=1 npm run seed → efface le catalogue puis recrée tout
 *
 * Crée aussi un compte administrateur à partir de SEED_ADMIN_EMAIL /
 * SEED_ADMIN_PASSWORD (voir .env.example) s'il n'existe pas encore.
 */
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '@payload-config'
import { bottleSvg, type BottleShape } from './lib/bottle'
import { slugify } from './lib/slugify'

type Seed = {
  name: string
  cat: string
  origin?: string
  vintage?: string
  volume?: string
  abv?: number
  description: string
  shape: BottleShape
  glass: string
  capsule: string
  labelColor?: string
  sale?: 'unit' | 'case' | 'both'
  price?: number
  caseUnits?: number
  casePrice?: number
  featured?: boolean
  availability?: 'in_stock' | 'on_order' | 'sold_out'
}

const categories = [
  {
    name: 'Vins rouges',
    order: 1,
    description:
      'De Bordeaux à Mendoza, des rouges pour les grillades comme pour les grandes tables.',
  },
  {
    name: 'Vins blancs',
    order: 2,
    description: 'Secs, ronds ou fruités : pour le poisson braisé, les crevettes et l’apéritif.',
  },
  { name: 'Rosés', order: 3, description: 'Frais et légers, à servir bien frais.' },
  {
    name: 'Champagnes',
    order: 4,
    description: 'Pour les mariages, les dots, les baptêmes et toutes les bonnes nouvelles.',
  },
  {
    name: 'Liqueurs',
    order: 5,
    description: 'Crèmes, liqueurs et digestifs, pour offrir ou pour les fêtes.',
  },
  {
    name: 'Spiritueux',
    order: 6,
    description: 'Whiskies, cognacs et rhums, pour offrir ou pour finir la soirée.',
  },
] as const

const products: Seed[] = [
  {
    name: 'Château Belle-Rive',
    cat: 'Vins rouges',
    origin: 'Bordeaux Supérieur, France',
    vintage: '2019',
    abv: 13.5,
    description:
      'Un bordeaux de merlot et de cabernet, souple et généreux. La valeur sûre de la cave pour recevoir. Fruits noirs, une pointe de vanille, tanins fondus. Parfait avec le poulet DG et les viandes braisées.',
    shape: 'bordeaux',
    glass: '#2a0f14',
    capsule: '#5E1324',
    price: 14500,
    sale: 'both',
    caseUnits: 6,
    casePrice: 82000,
    featured: true,
  },
  {
    name: 'Côtes-du-Rhône Les Garrigues',
    cat: 'Vins rouges',
    origin: 'Vallée du Rhône, France',
    vintage: '2021',
    abv: 14,
    description:
      'Grenache et syrah gorgés de soleil. Un rouge épicé qui tient tête aux plats relevés. Cerise mûre, poivre, garrigue. Avec le soya et le poisson braisé pimenté.',
    shape: 'bourgogne',
    glass: '#2b1d10',
    capsule: '#1E1210',
    price: 11000,
    sale: 'both',
    caseUnits: 6,
    casePrice: 62000,
    featured: true,
  },
  {
    name: 'Malbec Alto Valle',
    cat: 'Vins rouges',
    origin: 'Mendoza, Argentine',
    vintage: '2022',
    abv: 14,
    description: 'Un malbec dense et velouté, très apprécié pour les grillades du week-end.',
    shape: 'bordeaux',
    glass: '#1b1420',
    capsule: '#B8924A',
    price: 9500,
    sale: 'both',
    caseUnits: 6,
    casePrice: 54000,
  },
  {
    name: 'Pinot Noir Clos des Tilleuls',
    cat: 'Vins rouges',
    origin: 'Bourgogne, France',
    vintage: '2020',
    abv: 13,
    description: 'Un bourgogne fin et délicat, en petite quantité. Sur commande, livré sous 72 h.',
    shape: 'bourgogne',
    glass: '#2a1a12',
    capsule: '#5E1324',
    price: 26000,
    sale: 'both',
    caseUnits: 6,
    casePrice: 150000,
    availability: 'on_order',
  },
  {
    name: 'Sauvignon Blanc Rivage',
    cat: 'Vins blancs',
    origin: 'Val de Loire, France',
    vintage: '2023',
    abv: 12.5,
    description:
      'Vif et désaltérant, avec des notes d’agrumes. Le blanc des fruits de mer. Pamplemousse, herbe fraîche. Avec les crevettes grillées et le bar braisé.',
    shape: 'bourgogne',
    glass: '#b9b273',
    capsule: '#24352c',
    price: 10500,
    sale: 'both',
    caseUnits: 6,
    casePrice: 60000,
    featured: true,
  },
  {
    name: 'Chardonnay Terres Blanches',
    cat: 'Vins blancs',
    origin: 'Pays d’Oc, France',
    vintage: '2022',
    abv: 13,
    description: 'Un chardonnay rond, légèrement beurré, qui plaît à tout le monde.',
    shape: 'bourgogne',
    glass: '#c9b46a',
    capsule: '#B8924A',
    price: 8500,
    sale: 'both',
    caseUnits: 6,
    casePrice: 48000,
  },
  {
    name: 'Rosé de Provence Calanque',
    cat: 'Rosés',
    origin: 'Côtes de Provence, France',
    vintage: '2023',
    abv: 12.5,
    description: 'Pâle, sec et frais. À servir très frais, idéalement entre 8 et 10 °C.',
    shape: 'bourgogne',
    glass: '#e2a996',
    capsule: '#F4EAD5',
    price: 12000,
    sale: 'both',
    caseUnits: 6,
    casePrice: 68000,
    featured: true,
  },
  {
    name: 'Rosé Fruité Sable d’Or',
    cat: 'Rosés',
    origin: 'Espagne',
    abv: 11.5,
    description: 'Un rosé tendre et fruité, petit prix, pour les grandes tablées.',
    shape: 'bordeaux',
    glass: '#dd8f7d',
    capsule: '#5E1324',
    sale: 'case',
    caseUnits: 12,
    casePrice: 66000,
  },
  {
    name: 'Champagne Brut Réserve',
    cat: 'Champagnes',
    origin: 'Champagne, France',
    abv: 12,
    description:
      'Un brut élégant aux bulles fines. Le champagne des fêtes et des cérémonies. Pomme, brioche, finale fraîche. À l’apéritif ou au moment des discours.',
    shape: 'champagne',
    glass: '#16201a',
    capsule: '#C9A55A',
    price: 32000,
    sale: 'both',
    caseUnits: 6,
    casePrice: 185000,
    featured: true,
  },
  {
    name: 'Champagne Rosé Prestige',
    cat: 'Champagnes',
    origin: 'Champagne, France',
    abv: 12,
    description: 'Un rosé de champagne aux arômes de fruits rouges, pour marquer le coup.',
    shape: 'champagne',
    glass: '#2a0f14',
    capsule: '#e2a996',
    price: 48000,
  },
  {
    name: 'Crémant Blanc de Blancs',
    cat: 'Champagnes',
    origin: 'Bourgogne, France',
    abv: 12,
    description:
      'Des bulles fines à prix doux : l’alternative maligne au champagne pour les grandes réceptions.',
    shape: 'champagne',
    glass: '#1d2618',
    capsule: '#F4EAD5',
    price: 15000,
    featured: true,
  },
  {
    name: 'Crème de whisky irlandaise',
    cat: 'Liqueurs',
    origin: 'Irlande',
    volume: '70 cl',
    abv: 17,
    description: 'Une crème onctueuse au whisky et au cacao. Sur glace, ou dans le café.',
    shape: 'liqueur',
    glass: '#3a2416',
    capsule: '#1E1210',
    price: 13500,
    sale: 'both',
    caseUnits: 6,
    casePrice: 78000,
    featured: true,
  },
  {
    name: 'Liqueur d’orange triple sec',
    cat: 'Liqueurs',
    origin: 'France',
    volume: '70 cl',
    abv: 40,
    description: 'Une liqueur d’écorces d’orange, pour les cocktails ou en digestif.',
    shape: 'liqueur',
    glass: '#a85a24',
    capsule: '#5E1324',
    price: 16000,
    sale: 'both',
    caseUnits: 6,
    casePrice: 90000,
    availability: 'sold_out',
  },
  {
    name: 'Whisky Highland 12 ans',
    cat: 'Spiritueux',
    origin: 'Écosse',
    volume: '70 cl',
    abv: 40,
    description:
      'Un single malt doux et miellé, vieilli douze ans en fût de chêne. Le cadeau qui fait toujours plaisir. Miel, poire, une touche boisée. Nature ou avec un glaçon.',
    shape: 'whisky',
    glass: '#8a4a1c',
    capsule: '#1E1210',
    labelColor: '#1E1210',
    price: 38000,
    featured: true,
  },
  {
    name: 'Cognac VSOP Grande Champagne',
    cat: 'Spiritueux',
    origin: 'Cognac, France',
    volume: '70 cl',
    abv: 40,
    description:
      'Un cognac rond et chaleureux, pour les grandes occasions et les cadeaux d’entreprise.',
    shape: 'liqueur',
    glass: '#7a3a14',
    capsule: '#C9A55A',
    price: 45000,
  },
  {
    name: 'Rhum ambré des Caraïbes',
    cat: 'Spiritueux',
    origin: 'Martinique',
    volume: '70 cl',
    abv: 40,
    description:
      'Un rhum vieux aux notes de vanille et d’épices, pour les cocktails ou à déguster.',
    shape: 'whisky',
    glass: '#6a3412',
    capsule: '#5E1324',
    price: 18000,
  },
]

async function main() {
  const reset = process.argv.includes('--reset') || process.env.SEED_RESET === '1'
  const payload = await getPayload({ config })

  // Compte administrateur
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })
    if (!existing.docs.length) {
      await payload.create({ collection: 'users', data: { email, password, name: 'Propriétaire' } })
      payload.logger.info(`Compte admin créé : ${email}`)
    }
  }

  const count = await payload.count({ collection: 'products' })
  if (count.totalDocs > 0 && !reset) {
    payload.logger.info(
      'Le catalogue contient déjà des produits. Rien à faire (lancez SEED_RESET=1 npm run seed pour tout recréer).',
    )
    process.exit(0)
  }

  if (reset) {
    await payload.delete({ collection: 'products', where: { id: { exists: true } } })
    await payload.delete({ collection: 'categories', where: { id: { exists: true } } })
    await payload.delete({ collection: 'media', where: { id: { exists: true } } })
  }

  const catIds: Record<string, number> = {}
  for (const c of categories) {
    const doc = await payload.create({ collection: 'categories', data: { ...c } })
    catIds[c.name] = doc.id
  }

  for (const p of products) {
    const svg = bottleSvg({
      shape: p.shape,
      glass: p.glass,
      capsule: p.capsule,
      labelColor: p.labelColor,
      text: p.name,
    })
    const data = await sharp(Buffer.from(svg), { density: 600 }).resize(1200, 1500).png().toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: `Bouteille de ${p.name}` },
      file: { data, mimetype: 'image/png', name: `${slugify(p.name)}.png`, size: data.length },
    })
    await payload.create({
      collection: 'products',
      data: {
        name: p.name,
        category: catIds[p.cat],
        origin: p.origin,
        vintage: p.vintage,
        volume: p.volume ?? '75 cl',
        abv: p.abv,
        description: p.description,
        images: [media.id],
        sale: p.sale ?? 'unit',
        price: p.price,
        caseUnits: p.caseUnits,
        casePrice: p.casePrice,
        featured: p.featured ?? false,
        availability: p.availability ?? 'in_stock',
        active: true,
      },
    })
  }

  payload.logger.info(`${categories.length} catégories et ${products.length} produits créés.`)
  process.exit(0)
}

try {
  await main()
} catch (e) {
  console.error(e)
  process.exit(1)
}
