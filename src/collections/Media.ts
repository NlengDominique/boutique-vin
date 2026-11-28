import path from 'path'
import { revalidateHooks } from '../lib/revalidate'
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: {
    meta: { keywords: 'Photo' },
    group: 'Catalogue',
    hideAPIURL: true,
  },
  hooks: revalidateHooks('catalog', 'settings'),
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      label: 'Description de la photo',
      type: 'text',
      admin: {
        description:
          'Ex. « Bouteille de Château Margaux 2015, de face ». Utile pour Google et l’accessibilité.',
      },
    },
  ],
  upload: {
    // Dossier des photos envoyées : à sauvegarder et à conserver entre deux déploiements.
    staticDir: process.env.MEDIA_DIR || path.resolve(process.cwd(), 'media'),
    mimeTypes: ['image/*'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      {
        name: 'thumb',
        width: 160,
        height: 200,
        fit: 'contain',
        background: { r: 251, g: 246, b: 236, alpha: 1 },
        formatOptions: { format: 'webp' },
      },
      {
        name: 'card',
        width: 560,
        height: 700,
        fit: 'contain',
        background: { r: 251, g: 246, b: 236, alpha: 1 },
        formatOptions: { format: 'webp' },
      },
      {
        name: 'large',
        width: 1100,
        height: 1375,
        fit: 'contain',
        background: { r: 251, g: 246, b: 236, alpha: 1 },
        formatOptions: { format: 'webp' },
      },
    ],
    adminThumbnail: 'thumb',
  },
}
