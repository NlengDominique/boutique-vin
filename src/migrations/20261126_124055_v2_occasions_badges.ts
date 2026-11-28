import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_occasions" AS ENUM('mariage-dot', 'anniversaire', 'fin-annee', 'cadeau', 'apero', 'table');
  CREATE TYPE "public"."enum_products_badge" AS ENUM('new', 'bestseller', 'promo');
  CREATE TYPE "public"."enum_categories_drink_type" AS ENUM('rouge', 'blanc', 'rose', 'champagne', 'liqueur', 'spiritueux');
  CREATE TABLE "products_occasions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_occasions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "settings" ALTER COLUMN "shop_name" SET DEFAULT 'Wine Bourgoies Time';
  ALTER TABLE "settings" ALTER COLUMN "tagline" SET DEFAULT 'Fine wines & spirits';
  ALTER TABLE "settings" ALTER COLUMN "intro" SET DEFAULT 'Grands vins, champagnes et spiritueux choisis un à un, à la bouteille ou au carton. Vous choisissez ici, vous commandez sur WhatsApp, vous payez à la livraison.';
  ALTER TABLE "settings" ALTER COLUMN "whatsapp" SET DEFAULT '237698203241';
  ALTER TABLE "settings" ALTER COLUMN "phone" SET DEFAULT '+237 6 98 20 32 41';
  ALTER TABLE "settings" ALTER COLUMN "address" SET DEFAULT 'Adresse de la boutique
  Douala, Cameroun';
  ALTER TABLE "settings" ALTER COLUMN "legal_owner" SET DEFAULT 'ETS FREIND’S';
  ALTER TABLE "products_formats" ADD COLUMN "old_price" numeric;
  ALTER TABLE "products" ADD COLUMN "badge" "enum_products_badge";
  ALTER TABLE "categories" ADD COLUMN "drink_type" "enum_categories_drink_type";
  ALTER TABLE "settings" ADD COLUMN "same_day_cutoff" numeric DEFAULT 17;
  ALTER TABLE "products_occasions" ADD CONSTRAINT "products_occasions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_occasions_order_idx" ON "products_occasions" USING btree ("order");
  CREATE INDEX "products_occasions_parent_idx" ON "products_occasions" USING btree ("parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_occasions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_occasions" CASCADE;
  ALTER TABLE "settings" ALTER COLUMN "shop_name" SET DEFAULT 'Maison Ébène';
  ALTER TABLE "settings" ALTER COLUMN "tagline" SET DEFAULT 'Vins, champagnes et liqueurs, à la bouteille ou au carton.';
  ALTER TABLE "settings" ALTER COLUMN "intro" SET DEFAULT 'Une cave de quartier, des bouteilles choisies une à une. Choisissez sur le site, commandez sur WhatsApp, payez à la livraison.';
  ALTER TABLE "settings" ALTER COLUMN "whatsapp" SET DEFAULT '237600000000';
  ALTER TABLE "settings" ALTER COLUMN "phone" SET DEFAULT '+237 6 00 00 00 00';
  ALTER TABLE "settings" ALTER COLUMN "address" SET DEFAULT 'Adresse de la boutique
  Ville, Cameroun';
  ALTER TABLE "settings" ALTER COLUMN "legal_owner" DROP DEFAULT;
  ALTER TABLE "products_formats" DROP COLUMN "old_price";
  ALTER TABLE "products" DROP COLUMN "badge";
  ALTER TABLE "categories" DROP COLUMN "drink_type";
  ALTER TABLE "settings" DROP COLUMN "same_day_cutoff";
  DROP TYPE "public"."enum_products_occasions";
  DROP TYPE "public"."enum_products_badge";
  DROP TYPE "public"."enum_categories_drink_type";`)
}
