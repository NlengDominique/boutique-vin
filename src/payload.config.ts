import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Products } from './collections/Products'
import { Settings } from './globals/Settings'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    dateFormat: 'dd/MM/yyyy HH:mm',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: '| Administration',
      description: 'Espace de gestion de la boutique',
      icons: [{ rel: 'icon', type: 'image/png', url: '/icon.png' }],
      defaultOGImageType: 'off',
      openGraph: { title: 'Administration', description: 'Espace de gestion de la boutique', siteName: 'Administration' },
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
    },
    avatar: 'default',
  },
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: 'fr',
    // Pas de nom d'outil dans l'interface du propriétaire.
    translations: { fr: { general: { payloadSettings: 'Préférences' } } },
  },
  collections: [Products, Categories, Media, Users],
  globals: [Settings],
  editor: lexicalEditor(),
  // Pas d'API GraphQL ni de bac à sable : le site n'en a pas besoin.
  graphQL: { disable: true },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    // En production, les migrations s'appliquent automatiquement au démarrage.
    prodMigrations: migrations,
  }),
  sharp,
  upload: { limits: { fileSize: 10_000_000 } },
})
