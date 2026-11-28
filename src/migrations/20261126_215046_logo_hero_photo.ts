import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" ALTER COLUMN "shop_name" SET DEFAULT 'Wine Bourgeois Time';
  ALTER TABLE "settings" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_hero_image_idx" ON "settings" USING btree ("hero_image_id");
  UPDATE "settings" SET "shop_name" = 'Wine Bourgeois Time' WHERE "shop_name" = 'Wine Bourgoies Time';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP CONSTRAINT "settings_hero_image_id_media_id_fk";
  
  DROP INDEX "settings_hero_image_idx";
  ALTER TABLE "settings" ALTER COLUMN "shop_name" SET DEFAULT 'Wine Bourgoies Time';
  ALTER TABLE "settings" DROP COLUMN "hero_image_id";`)
}
