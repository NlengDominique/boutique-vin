import { revalidateHooks } from '../lib/revalidate'
import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/slugify'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Produit', plural: 'Produits' },
  admin: {
    meta: { keywords: 'Produit' },
    useAsTitle: 'name',
    group: 'Catalogue',
    defaultColumns: ['name', 'category', 'sale', 'price', 'casePrice', 'availability', 'active'],
    listSearchableFields: ['name', 'origin'],
    hideAPIURL: true,
  },
  defaultSort: 'name',
  hooks: revalidateHooks('catalog'),
  access: {
    // Le public ne voit que les produits actifs ; les administrateurs voient tout.
    read: ({ req }) => (req.user ? true : { active: { equals: true } }),
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          label: 'Nom du produit',
          type: 'text',
          required: true,
          admin: { width: '60%' },
        },
        {
          name: 'category',
          label: 'Catégorie',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
          admin: { width: '40%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'origin',
          label: 'Origine',
          type: 'text',
          admin: { width: '40%', placeholder: 'Bordeaux, France' },
        },
        {
          name: 'vintage',
          label: 'Millésime',
          type: 'text',
          admin: { width: '20%', placeholder: '2019' },
        },
        {
          name: 'volume',
          label: 'Contenance',
          type: 'text',
          defaultValue: '75 cl',
          admin: { width: '20%' },
        },
        {
          name: 'abv',
          label: 'Degré (% vol.)',
          type: 'number',
          admin: { width: '20%', step: 0.5 },
        },
      ],
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      admin: { rows: 5, description: 'Présentez le produit en quelques phrases.' },
    },
    {
      name: 'images',
      label: 'Photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'La première photo est la photo principale. Fond uni conseillé.' },
    },
    {
      name: 'sale',
      label: 'Vendu',
      type: 'radio',
      required: true,
      defaultValue: 'unit',
      options: [
        { label: 'À l’unité', value: 'unit' },
        { label: 'Au carton', value: 'case' },
        { label: 'À l’unité et au carton', value: 'both' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          label: 'Prix à l’unité (FCFA)',
          type: 'number',
          min: 0,
          admin: { width: '33%', condition: (_, d) => d?.sale !== 'case' },
          validate: (
            v: number | null | undefined,
            { siblingData }: { siblingData: { sale?: string } },
          ) =>
            siblingData?.sale === 'case' || typeof v === 'number'
              ? true
              : 'Indiquez le prix à l’unité.',
        },
        {
          name: 'caseUnits',
          label: 'Bouteilles par carton',
          type: 'number',
          min: 2,
          defaultValue: 6,
          admin: { width: '33%', condition: (_, d) => d?.sale === 'case' || d?.sale === 'both' },
          validate: (
            v: number | null | undefined,
            { siblingData }: { siblingData: { sale?: string } },
          ) =>
            siblingData?.sale === 'unit' || (typeof v === 'number' && v >= 2)
              ? true
              : 'Indiquez le nombre de bouteilles (2 ou plus).',
        },
        {
          name: 'casePrice',
          label: 'Prix du carton (FCFA)',
          type: 'number',
          min: 0,
          admin: { width: '33%', condition: (_, d) => d?.sale === 'case' || d?.sale === 'both' },
          validate: (
            v: number | null | undefined,
            { siblingData }: { siblingData: { sale?: string } },
          ) =>
            siblingData?.sale === 'unit' || typeof v === 'number'
              ? true
              : 'Indiquez le prix du carton.',
        },
      ],
    },
    {
      name: 'active',
      label: 'Visible sur le site',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Décochez pour désactiver le produit : il disparaît du site sans être supprimé.',
      },
    },
    {
      name: 'availability',
      label: 'Disponibilité',
      type: 'select',
      defaultValue: 'in_stock',
      options: [
        { label: 'En stock', value: 'in_stock' },
        { label: 'Sur commande', value: 'on_order' },
        { label: 'Épuisé', value: 'sold_out' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'featured',
      label: 'Mettre en avant sur l’accueil',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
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
          ({ value, data }) => {
            if (value) return slugify(value)
            const base = [data?.name, data?.vintage].filter(Boolean).join(' ')
            return base ? slugify(base) : value
          },
        ],
      },
    },
  ],
}
