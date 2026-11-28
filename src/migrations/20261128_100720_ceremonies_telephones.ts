import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "settings_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL
  );
  
  CREATE TABLE "settings_events" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "settings" ADD COLUMN "events_enabled" boolean DEFAULT true;
  ALTER TABLE "settings" ADD COLUMN "events_title" varchar DEFAULT 'Vos cérémonies, notre cave';
  ALTER TABLE "settings" ADD COLUMN "events_intro" varchar DEFAULT 'Mariage, anniversaire, baptême ou fête d’entreprise : nous vous conseillons sur les quantités et les vins, préparons votre commande en cartons et la livrons sur le lieu de votre événement.';
  ALTER TABLE "settings" ADD COLUMN "events_cta" varchar DEFAULT 'Demander un devis sur WhatsApp';
  ALTER TABLE "settings_phones" ADD CONSTRAINT "settings_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_events" ADD CONSTRAINT "settings_events_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "settings_phones_order_idx" ON "settings_phones" USING btree ("_order");
  CREATE INDEX "settings_phones_parent_id_idx" ON "settings_phones" USING btree ("_parent_id");
  CREATE INDEX "settings_events_order_idx" ON "settings_events" USING btree ("_order");
  CREATE INDEX "settings_events_parent_id_idx" ON "settings_events" USING btree ("_parent_id");
  -- Reprise des données existantes : l'ancien téléphone devient le premier numéro de la liste.
  INSERT INTO "settings_phones" ("_order", "_parent_id", "id", "number")
    SELECT 1, "id", substr(md5(random()::text || "id"::text), 1, 24), "phone"
    FROM "settings" WHERE "phone" IS NOT NULL AND "phone" <> '';
  -- Exemples d'événements pour la boutique déjà configurée (modifiables dans l'admin).
  INSERT INTO "settings_events" ("_order", "_parent_id", "id", "name", "text")
    SELECT v."o", s."id", substr(md5(random()::text || s."id"::text || v."o"::text), 1, 24), v."n", v."t"
    FROM "settings" s
    CROSS JOIN (VALUES
      (1, 'Mariages', 'Champagnes et grands vins pour le toast et le repas'),
      (2, 'Dots et fiançailles', 'Des quantités confortables, livrées à temps'),
      (3, 'Anniversaires', 'Du pétillant aux liqueurs, pour tous les goûts'),
      (4, 'Baptêmes', 'Une sélection élégante pour vos invités'),
      (5, 'Fêtes d''entreprise', 'Cocktails, séminaires et fins d''année'),
      (6, 'Soirées entre amis', 'Retrouvailles, remises de diplômes, pendaisons de crémaillère')
    ) AS v("o", "n", "t");
  ALTER TABLE "settings" DROP COLUMN "phone";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "settings_phones" CASCADE;
  DROP TABLE "settings_events" CASCADE;
  ALTER TABLE "settings" ADD COLUMN "phone" varchar DEFAULT '+237 6 98 20 32 41';
  UPDATE "settings" s SET "phone" = p."number"
    FROM "settings_phones" p WHERE p."_parent_id" = s."id" AND p."_order" = 1;
  ALTER TABLE "settings" DROP COLUMN "events_enabled";
  ALTER TABLE "settings" DROP COLUMN "events_title";
  ALTER TABLE "settings" DROP COLUMN "events_intro";
  ALTER TABLE "settings" DROP COLUMN "events_cta";`)
}
