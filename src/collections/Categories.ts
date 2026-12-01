import { revalidateHooks } from '../lib/revalidate'
import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/slugify'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Catégorie', plural: 'Catégories' },
  admin: {
    meta: { keywords: 'Catégorie' },
    useAsTitle: 'name',
    group: 'Catalogue',
    defaultColumns: ['name', 'order', 'slug'],
    hideAPIURL: true,
  },
  defaultSort: 'order',
  hooks: revalidateHooks('catalog'),
  access: { read: () => true },
  fields: [
    { name: 'name', label: 'Nom', type: 'text', required: true },
    {
      name: 'description',
      label: 'Phrase de présentation',
      type: 'textarea',
      admin: {
        description:
          'Une courte phrase (environ 60 caractères), affichée sous le nom sur l’accueil et en haut de la catégorie. Exemple : « Pour trinquer et célébrer ».',
      },
    },
    {
      name: 'order',
      label: 'Ordre d’affichage',
      type: 'number',
      defaultValue: 10,
      admin: {
        position: 'sidebar',
        description: 'Les plus petits nombres s’affichent en premier.',
      },
    },
    {
      name: 'slug',
      label: 'Adresse (URL)',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Générée automatiquement à partir du nom.' },
      hooks: {
        beforeValidate: [
          ({ value, data }) => (value ? slugify(value) : data?.name ? slugify(data.name) : value),
        ],
      },
    },
  ],
}
