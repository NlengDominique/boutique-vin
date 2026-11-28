# Boutique de vins — Next.js + Payload CMS

Site catalogue de vins, champagnes et liqueurs, avec commande sur **WhatsApp** et un espace d'administration pour le propriétaire. Le périmètre suit le cahier des charges v1.0 du 25/11/26.

- **Site public** : accueil, carte (catalogue, recherche, catégories), fiche produit, contact (avec livraison), mentions légales.
- **Commande** : le bouton « Commander sur WhatsApp » de chaque fiche ouvre WhatsApp avec un message prérempli : nom du produit, format choisi (unité ou carton), prix et lien vers la fiche. Le client y précise la quantité et l'envoie. Pas de paiement en ligne.
- **Contrôle de l'âge** : une fenêtre « Avez-vous 18 ans ou plus ? » s'affiche à la première visite, puis la réponse est mémorisée 30 jours dans un cookie.
- **Admin** (`/admin`, en français) : produits, photos, catégories, prix, visibilité, disponibilité (en stock, sur commande, épuisé), mise en avant sur l'accueil, et infos de la boutique (nom, numéro WhatsApp, horaires, zones de livraison, mentions légales).

Stack : Next.js 16, Payload CMS 3, PostgreSQL. Polices auto-hébergées (Bodoni Moda, Karla), sans appel à Google Fonts.

---

## Démarrer en local

Prérequis : Node 22 et PostgreSQL.

```bash
cp .env.example .env        # puis remplissez DATABASE_URL, PAYLOAD_SECRET, etc.
npm install
npm run migrate             # crée les tables
npm run seed                # données de démo + compte admin (SEED_ADMIN_*)
npm run dev                 # http://localhost:3000  et  /admin
```

`SEED_RESET=1 npm run seed` efface le catalogue et recrée les données de démo.

> **Avant la livraison au client**, supprimez les produits de démo depuis l'admin, ou lancez une base vierge sans `seed` puis créez le compte admin depuis `/admin`.

## Modifier le modèle de données

Les tables sont gérées par migrations, en local comme en production :

```bash
npm run migrate:create nom-du-changement   # après avoir modifié une collection
npm run migrate
npm run generate:types
```

En production, les migrations en attente s'appliquent **automatiquement au démarrage** (`prodMigrations`).

---

## Mise en ligne sur le VPS (Docker)

Sur un VPS Ubuntu avec Docker installé :

```bash
git clone <dépôt> boutique && cd boutique
cp .env.example .env
# Remplissez : POSTGRES_PASSWORD, PAYLOAD_SECRET (openssl rand -hex 32),
# NEXT_PUBLIC_SITE_URL=https://votre-domaine.cm
docker compose up -d --build
```

Le site écoute sur `127.0.0.1:3000`. Ajoutez Nginx et HTTPS :

```bash
sudo apt install nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.conf /etc/nginx/sites-available/boutique   # remplacez exemple.cm
sudo ln -s /etc/nginx/sites-available/boutique /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d votre-domaine.cm -d www.votre-domaine.cm
```

Ensuite, ouvrez `https://votre-domaine.cm/admin` : la première visite propose de créer le compte administrateur.

**Données à sauvegarder** : le volume `pgdata` (base) et le volume `media` (photos).

```bash
docker compose exec db pg_dump -U cave cave > sauvegarde-$(date +%F).sql
```

### Sans Docker (PM2)

```bash
npm ci && npm run build
cp -r .next/static .next/standalone/.next/
cd .next/standalone
MEDIA_DIR=/var/www/boutique/media PORT=3000 pm2 start server.js --name boutique
```

`DATABASE_URL`, `PAYLOAD_SECRET` et `NEXT_PUBLIC_SITE_URL` doivent être présents dans l'environnement.

---

## Remise au client : à compléter dans l'admin

Dans **Réglages → Infos de la boutique** :

1. Nom de la boutique et phrase d'accroche
2. **Numéro WhatsApp** au format international sans `+` (ex. `237690123456`)
3. Adresse, téléphone, horaires, lien Google Maps
4. Zones et frais de livraison
5. Raison sociale et RCCM/NIU (mentions légales)

Ensuite, dans **Catalogue** : catégories, puis produits avec photos et prix.

### Guide express pour le propriétaire

- **Ajouter un produit** : Catalogue → Produits → Créer. Renseignez le nom, la catégorie, la description, les photos et la disponibilité. Dans « Vendu », choisissez à l'unité, au carton (nombre de bouteilles et prix du carton) ou les deux.
- **Masquer sans supprimer** : décochez « Visible sur le site ».
- **Rupture** : passez la disponibilité sur « Épuisé ». La fiche reste en ligne avec la mention « Épuisé » ; pour la retirer du site, décochez « Visible sur le site ».
- **Accueil** : cochez « Mettre en avant sur l'accueil » sur les produits à montrer.
- **Photos** : fond uni, bouteille de face, format portrait. Elles sont converties en WebP et redimensionnées automatiquement.

---

## Structure

```
src/
  app/(frontend)/        pages publiques + styles.css (identité visuelle)
  app/(payload)/         admin et API Payload (généré)
  collections/           Products, Categories, Media, Users
  globals/Settings.ts    infos de la boutique
  components/            ProductCard, OrderPanel (WhatsApp), Gallery, AgeGate…
  lib/                   données, format des prix, message WhatsApp, bouteille SVG
  migrations/            schéma PostgreSQL
  seed.ts                données de démonstration
deploy/nginx.conf
Dockerfile, docker-compose.yml
```
