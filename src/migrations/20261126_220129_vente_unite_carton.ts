import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_sale" AS ENUM('unit', 'case', 'both');
  ALTER TABLE "products" ALTER COLUMN "price" DROP NOT NULL;
  ALTER TABLE "settings" ALTER COLUMN "tagline" SET DEFAULT 'Vins, champagnes et liqueurs à Douala';
  ALTER TABLE "products" ADD COLUMN "sale" "enum_products_sale" DEFAULT 'unit' NOT NULL;
  ALTER TABLE "products" ADD COLUMN "case_units" numeric DEFAULT 6;
  ALTER TABLE "products" ADD COLUMN "case_price" numeric;
  UPDATE "settings" SET "tagline" = 'Vins, champagnes et liqueurs à Douala' WHERE "tagline" = 'Fine wines & spirits';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ALTER COLUMN "price" SET NOT NULL;
  ALTER TABLE "settings" ALTER COLUMN "tagline" SET DEFAULT 'Fine wines & spirits';
  ALTER TABLE "products" DROP COLUMN "sale";
  ALTER TABLE "products" DROP COLUMN "case_units";
  ALTER TABLE "products" DROP COLUMN "case_price";
  DROP TYPE "public"."enum_products_sale";`)
}
