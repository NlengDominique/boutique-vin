import { revalidateHooks } from '../lib/revalidate'
import type { GlobalConfig } from 'payload'
import { EVENTS_DEFAULTS } from '../lib/events'

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Infos de la boutique',
  admin: {
    meta: { keywords: 'Infos de la boutique' },
    group: 'Réglages',
    hideAPIURL: true,
  },
  access: { read: () => true },
  hooks: { afterChange: revalidateHooks('settings').afterChange },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Boutique',
          fields: [
            {
              name: 'shopName',
              label: 'Nom de la boutique',
              type: 'text',
              required: true,
              defaultValue: 'Wine Bourgeois Time',
            },
            {
              name: 'tagline',
              label: 'Phrase d’accroche',
              type: 'text',
              defaultValue: 'Vins, champagnes et liqueurs à Douala',
            },
            {
              name: 'intro',
              label: 'Présentation (accueil)',
              type: 'textarea',
              defaultValue:
                'Grands vins, champagnes et liqueurs choisis un à un. Vous choisissez ici, vous commandez sur WhatsApp, vous payez à la livraison.',
            },
            {
              name: 'heroImage',
              label: 'Photo de la boutique (accueil)',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Grande photo en haut de l’accueil : rayons, vitrine ou comptoir. Format paysage, au moins 1600 px de large. Sans photo, l’accueil affiche le titre seul.',
              },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              name: 'whatsapp',
              label: 'Numéro WhatsApp des commandes',
              type: 'text',
              required: true,
              defaultValue: '237698203241',
              admin: { description: 'Format international sans + ni espaces. Ex. 237690123456' },
              validate: (v: string | null | undefined) =>
                !v || /^\d{8,15}$/.test(v)
                  ? true
                  : 'Chiffres uniquement, avec l’indicatif pays (ex. 237690123456).',
            },
            {
              name: 'phones',
              label: 'Numéros de téléphone (appels)',
              type: 'array',
              labels: { singular: 'Numéro', plural: 'Numéros' },
              admin: {
                description:
                  'Numéros affichés sur le site et proposés par le bouton d’appel. Le numéro WhatsApp ci-dessus reste distinct.',
              },
              defaultValue: [{ number: '+237 6 98 20 32 41' }],
              fields: [
                {
                  name: 'number',
                  label: 'Numéro',
                  type: 'text',
                  required: true,
                  admin: { placeholder: '+237 6 90 12 34 56' },
                  validate: (v: string | null | undefined) =>
                    !v || /^\+?[\d\s().-]{8,20}$/.test(v)
                      ? true
                      : 'Numéro invalide (chiffres, espaces et « + » uniquement).',
                },
              ],
            },
            { name: 'email', label: 'E-mail', type: 'email' },
            {
              name: 'address',
              label: 'Adresse',
              type: 'textarea',
              defaultValue: 'Adresse de la boutique\nDouala, Cameroun',
            },
            { name: 'mapUrl', label: 'Lien Google Maps', type: 'text' },
            {
              name: 'hours',
              label: 'Horaires',
              type: 'array',
              labels: { singular: 'Ligne', plural: 'Lignes' },
              defaultValue: [
                { days: 'Lundi – samedi', time: '9 h – 21 h' },
                { days: 'Dimanche', time: '14 h – 20 h' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'days', label: 'Jours', type: 'text', required: true },
                    { name: 'time', label: 'Heures', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Livraison',
          fields: [
            {
              name: 'delivery',
              label: 'Zones et frais',
              type: 'array',
              labels: { singular: 'Zone', plural: 'Zones' },
              defaultValue: [
                { zone: 'Centre-ville', fee: 'Offerte dès 2 cartons' },
                { zone: 'Autres quartiers', fee: 'À partir de 1 500 FCFA' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'zone', label: 'Zone', type: 'text', required: true },
                    { name: 'fee', label: 'Frais / délai', type: 'text', required: true },
                  ],
                },
              ],
            },
            {
              name: 'deliveryNote',
              label: 'Conditions',
              type: 'textarea',
              defaultValue:
                'Livraison le jour même pour toute commande confirmée avant 17 h. Paiement en espèces ou Mobile Money à la réception.',
            },
          ],
        },
        {
          label: 'Cérémonies',
          fields: [
            {
              name: 'eventsEnabled',
              label: 'Afficher la section sur l’accueil',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'eventsTitle',
              label: 'Titre',
              type: 'text',
              defaultValue: 'Vos cérémonies, notre cave',
            },
            {
              name: 'eventsIntro',
              label: 'Texte de présentation',
              type: 'textarea',
              defaultValue: EVENTS_DEFAULTS.intro,
            },
            {
              name: 'events',
              label: 'Types d’événements',
              type: 'array',
              labels: { singular: 'Événement', plural: 'Événements' },
              defaultValue: EVENTS_DEFAULTS.items,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', label: 'Nom', type: 'text', required: true },
                    { name: 'text', label: 'Courte phrase', type: 'text' },
                  ],
                },
              ],
            },
            {
              name: 'eventsCta',
              label: 'Texte du bouton',
              type: 'text',
              defaultValue: 'Demander un devis sur WhatsApp',
            },
          ],
        },
        {
          label: 'Mentions légales',
          fields: [
            {
              name: 'legalOwner',
              label: 'Raison sociale',
              type: 'text',
              defaultValue: 'ETS FREIND’S',
            },
            { name: 'legalId', label: 'RCCM / NIU', type: 'text' },
            { name: 'legalExtra', label: 'Texte complémentaire', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
