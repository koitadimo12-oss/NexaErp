import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMouvementsStock1764200000000
  implements MigrationInterface
{
  name = 'CreateMouvementsStock1764200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE mouvements_stock (
        id CHAR(36) NOT NULL,
        stockId CHAR(36) NOT NULL,
        type ENUM('ENTREE', 'SORTIE', 'AJUSTEMENT') NOT NULL,
        quantite INT NOT NULL,
        ancienneQuantite INT NOT NULL,
        nouvelleQuantite INT NOT NULL,
        motif VARCHAR(255) NULL,
        entrepriseId CHAR(36) NOT NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX IDX_mouvements_stock_stockId (stockId),
        CONSTRAINT FK_mouvements_stock_stock
          FOREIGN KEY (stockId) REFERENCES stocks(id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE mouvements_stock`);
  }
}