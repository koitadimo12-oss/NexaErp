import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPaidSubscriptionFields1795644000000
  implements MigrationInterface
{
  name = 'AddPaidSubscriptionFields1795644000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Date de début de l'abonnement payant.
    await queryRunner.query(`
      ALTER TABLE companies
      ADD subscriptionStartedAt DATETIME NULL
    `);

    // Date de fin de l'abonnement payant.
    await queryRunner.query(`
      ALTER TABLE companies
      ADD subscriptionEndsAt DATETIME NULL
    `);

    // Date de confirmation manuelle du paiement.
    await queryRunner.query(`
      ALTER TABLE companies
      ADD paymentConfirmedAt DATETIME NULL
    `);

    // Référence facultative du paiement.
    await queryRunner.query(`
      ALTER TABLE companies
      ADD paymentReference VARCHAR(150) NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Suppression des colonnes ajoutées.
    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN paymentReference
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN paymentConfirmedAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN subscriptionEndsAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN subscriptionStartedAt
    `);
  }
}