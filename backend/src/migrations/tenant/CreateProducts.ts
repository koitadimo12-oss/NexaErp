
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1763931600000 implements MigrationInterface {
  name = 'CreateProducts1763931600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE products (
        id CHAR(36) NOT NULL,
        nom VARCHAR(100) NOT NULL,
        reference VARCHAR(50) NOT NULL,
        description TEXT NULL,
        prixAchat DECIMAL(10,2) NOT NULL DEFAULT 0,
        prixVente DECIMAL(10,2) NOT NULL DEFAULT 0,
        categorieId CHAR(36) NULL,
        isActive TINYINT(1) NOT NULL DEFAULT 1,
        entrepriseId CHAR(36) NOT NULL,
        createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (id),
        UNIQUE KEY UQ_products_reference (reference)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE products');
  }
}
