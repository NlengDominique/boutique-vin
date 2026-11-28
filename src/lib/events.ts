/** Contenu par défaut de la section « Cérémonies » (modifiable ensuite dans l'administration). */
export const EVENTS_DEFAULTS = {
  intro:
    'Mariage, anniversaire, baptême ou fête d’entreprise : nous vous conseillons sur les quantités et les vins, préparons votre commande en cartons et la livrons sur le lieu de votre événement.',
  items: [
    { name: 'Mariages', text: 'Champagnes et grands vins pour le toast et le repas' },
    { name: 'Dots et fiançailles', text: 'Des quantités confortables, livrées à temps' },
    { name: 'Anniversaires', text: 'Du pétillant aux liqueurs, pour tous les goûts' },
    { name: 'Baptêmes', text: 'Une sélection élégante pour vos invités' },
    { name: 'Fêtes d’entreprise', text: 'Cocktails, séminaires et fins d’année' },
    { name: 'Soirées entre amis', text: 'Retrouvailles, remises de diplômes, pendaisons de crémaillère' },
  ],
} as const
