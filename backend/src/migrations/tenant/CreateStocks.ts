import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateStocks1764100000000 implements MigrationInterface {
  name = 'CreateStocks1764100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE stocks (
        id CHAR(36) NOT NULL,
        productId CHAR(36) NOT NULL,
        quantite INT NOT NULL DEFAULT 0,
        seuilAlerte INT NOT NULL DEFAULT 0,
        entrepriseId CHAR(36) NOT NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY UQ_stocks_product_entreprise (productId, entrepriseId)
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE stocks`);
  }
}