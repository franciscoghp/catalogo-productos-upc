import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796327677362 implements MigrationInterface {
  name = 'InitialSchema1796327677362';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "products" (
                "id" SERIAL NOT NULL,
                "source_id" integer,
                "upc_code" bigint,
                "upc_description" character varying(255) NOT NULL,
                "category_code" character varying(10) NOT NULL,
                "subcategory_code" character varying(20) NOT NULL,
                "date_added" TIMESTAMP WITH TIME ZONE,
                "updated_date" TIMESTAMP WITH TIME ZONE,
                "added_by" character varying(150) NOT NULL,
                "modified_by" character varying(150) NOT NULL,
                "observations" text array NOT NULL DEFAULT '{}',
                CONSTRAINT "uq_products_upc_code" UNIQUE ("upc_code"),
                CONSTRAINT "ck_products_upc_code" CHECK (
                    "upc_code" BETWEEN 0 AND 999999999999
                ),
                CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "subcategories" (
                "code" character varying(20) NOT NULL,
                "name" character varying(100) NOT NULL,
                "category_code" character varying(10) NOT NULL,
                CONSTRAINT "uq_subcategories_category_code" UNIQUE ("category_code", "code"),
                CONSTRAINT "PK_83d2c895ee7bbb623cc71aabe53" PRIMARY KEY ("code")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "categories" (
                "code" character varying(10) NOT NULL,
                "name" character varying(100) NOT NULL,
                CONSTRAINT "PK_77d7eff8a7aaa05457a12b8007a" PRIMARY KEY ("code")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "import_rows" (
                "id" SERIAL NOT NULL,
                "row_hash" character(64) NOT NULL,
                "occurrence" integer NOT NULL,
                "line_number" integer NOT NULL,
                "raw_line" text NOT NULL,
                "observations" text array NOT NULL DEFAULT '{}',
                "product_id" integer,
                CONSTRAINT "uq_import_rows_hash_occurrence" UNIQUE ("row_hash", "occurrence"),
                CONSTRAINT "PK_45b442c5ced30d539ba20c3ec32" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TYPE "public"."user_role" AS ENUM('admin', 'manager')
        `);
    await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL NOT NULL,
                "username" character varying(150) NOT NULL,
                "password_hash" character varying(100) NOT NULL,
                "role" "public"."user_role" NOT NULL,
                CONSTRAINT "uq_users_username" UNIQUE ("username"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "fk_products_subcategory" FOREIGN KEY ("category_code", "subcategory_code") REFERENCES "subcategories"("category_code", "code") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "subcategories"
            ADD CONSTRAINT "FK_540e832ce59fa4d5b2b7ad62072" FOREIGN KEY ("category_code") REFERENCES "categories"("code") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "import_rows"
            ADD CONSTRAINT "FK_07e8d738b3eec8f567e3ea40dc6" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "import_rows" DROP CONSTRAINT "FK_07e8d738b3eec8f567e3ea40dc6"
        `);
    await queryRunner.query(`
            ALTER TABLE "subcategories" DROP CONSTRAINT "FK_540e832ce59fa4d5b2b7ad62072"
        `);
    await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "fk_products_subcategory"
        `);
    await queryRunner.query(`
            DROP TABLE "users"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."user_role"
        `);
    await queryRunner.query(`
            DROP TABLE "import_rows"
        `);
    await queryRunner.query(`
            DROP TABLE "categories"
        `);
    await queryRunner.query(`
            DROP TABLE "subcategories"
        `);
    await queryRunner.query(`
            DROP TABLE "products"
        `);
  }
}
