import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    meta: { keywords: 'Utilisateur' },
    useAsTitle: 'email',
    group: 'Réglages',
    defaultColumns: ['name', 'email'],
    hideAPIURL: true,
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  fields: [{ name: 'name', label: 'Nom', type: 'text' }],
}
