import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Recentre le modèle sur le cahier des charges : un prix par produit,
 * sans formats, occasions, badges, type de boisson ni horloge de livraison.
 * Les données existantes sont reprises avant la suppression des colonnes :
 * le prix vient du format « bouteille » (sinon du format le moins cher),
 * et le texte « En bouche » est ajouté à la fin de la description.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "products" ADD COLUMN "price" numeric;
  UPDATE "products" p SET "price" = COALESCE(
    (SELECT f."price" FROM "products_formats" f WHERE f."_parent_id" = p."id" AND f."kind" = 'bottle' ORDER BY f."_order" LIMIT 1),
    (SELECT MIN(f."price") FROM "products_formats" f WHERE f."_parent_id" = p."id"),
    0
  );
  UPDATE "products" SET "description" = CONCAT_WS(' ', NULLIF("description", ''), "tasting")
    WHERE "tasting" IS NOT NULL AND "tasting" <> '';
  ALTER TABLE "products" ALTER COLUMN "price" SET NOT NULL;

  DROP TABLE "products_formats" CASCADE;
  DROP TABLE "products_occasions" CASCADE;
  ALTER TABLE "settings" DROP CONSTRAINT "settings_logo_id_media_id_fk";
  DROP INDEX "settings_logo_idx";
  ALTER TABLE "settings" ALTER COLUMN "intro" SET DEFAULT 'Grands vins, champagnes et liqueurs choisis un à un. Vous choisissez ici, vous commandez sur WhatsApp, vous payez à la livraison.';
  ALTER TABLE "products" DROP COLUMN "tasting";
  ALTER TABLE "products" DROP COLUMN "badge";
  ALTER TABLE "categories" DROP COLUMN "drink_type";
  ALTER TABLE "settings" DROP COLUMN "logo_id";
  ALTER TABLE "settings" DROP COLUMN "facebook";
  ALTER TABLE "settings" DROP COLUMN "instagram";
  ALTER TABLE "settings" DROP COLUMN "same_day_cutoff";
  DROP TYPE "public"."enum_products_formats_kind";
  DROP TYPE "public"."enum_products_occasions";
  DROP TYPE "public"."enum_products_badge";
  DROP TYPE "public"."enum_categories_drink_type";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_formats_kind" AS ENUM('bottle', 'case');
  CREATE TYPE "public"."enum_products_occasions" AS ENUM('mariage-dot', 'anniversaire', 'fin-annee', 'cadeau', 'apero', 'table');
  CREATE TYPE "public"."enum_products_badge" AS ENUM('new', 'bestseller', 'promo');
  CREATE TYPE "public"."enum_categories_drink_type" AS ENUM('rouge', 'blanc', 'rose', 'champagne', 'liqueur', 'spiritueux');
  CREATE TABLE "products_formats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_products_formats_kind" DEFAULT 'bottle' NOT NULL,
  	"units" numeric DEFAULT 6,
  	"price" numeric NOT NULL,
  	"old_price" numeric,
  	"available" boolean DEFAULT true
  );
  
  CREATE TABLE "products_occasions" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_products_occasions",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "settings" ALTER COLUMN "intro" SET DEFAULT 'Grands vins, champagnes et spiritueux choisis un à un, à la bouteille ou au carton. Vous choisissez ici, vous commandez sur WhatsApp, vous payez à la livraison.';
  ALTER TABLE "products" ADD COLUMN "tasting" varchar;
  ALTER TABLE "products" ADD COLUMN "badge" "enum_products_badge";
  ALTER TABLE "categories" ADD COLUMN "drink_type" "enum_categories_drink_type";
  ALTER TABLE "settings" ADD COLUMN "logo_id" integer;
  ALTER TABLE "settings" ADD COLUMN "facebook" varchar;
  ALTER TABLE "settings" ADD COLUMN "instagram" varchar;
  ALTER TABLE "settings" ADD COLUMN "same_day_cutoff" numeric DEFAULT 17;
  ALTER TABLE "products_formats" ADD CONSTRAINT "products_formats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_occasions" ADD CONSTRAINT "products_occasions_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_formats_order_idx" ON "products_formats" USING btree ("_order");
  CREATE INDEX "products_formats_parent_id_idx" ON "products_formats" USING btree ("_parent_id");
  CREATE INDEX "products_occasions_order_idx" ON "products_occasions" USING btree ("order");
  CREATE INDEX "products_occasions_parent_idx" ON "products_occasions" USING btree ("parent_id");
  ALTER TABLE "settings" ADD CONSTRAINT "settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_logo_idx" ON "settings" USING btree ("logo_id");
  ALTER TABLE "products" DROP COLUMN "price";`)
}
