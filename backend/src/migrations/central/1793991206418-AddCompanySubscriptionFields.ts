import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanySubscriptionFields1793991206418
  implements MigrationInterface
{
  name = 'AddCompanySubscriptionFields1793991206418';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ajout des informations relatives aux abonnements.
    await queryRunner.query(`
      ALTER TABLE companies
      ADD subscriptionStatus ENUM(
        'NOT_STARTED',
        'TRIAL',
        'ACTIVE',
        'EXPIRED',
        'CANCELLED'
      ) NOT NULL DEFAULT 'NOT_STARTED'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD trialStartedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD trialEndsAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD activatedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD suspendedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD suspensionReason TEXT NULL
    `);

    // Adaptation des colonnes existantes sans supprimer leurs données.
    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY address VARCHAR(255) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY phone VARCHAR(30) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY email VARCHAR(255) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY status ENUM(
        'PENDING',
        'ACTIVE',
        'REJECTED',
        'SUSPENDED'
      ) NOT NULL DEFAULT 'ACTIVE'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycStatus ENUM(
        'NOT_SUBMITTED',
        'PENDING',
        'APPROVED',
        'REJECTED'
      ) NOT NULL DEFAULT 'NOT_SUBMITTED'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycSubmittedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycValidatedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycRejectionReason TEXT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Restauration des types de colonnes précédents.
    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycRejectionReason TEXT NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycValidatedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycSubmittedAt DATETIME NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY kycStatus VARCHAR(20)
      NOT NULL DEFAULT 'NOT_SUBMITTED'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY status VARCHAR(20)
      NOT NULL DEFAULT 'ACTIVE'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY email VARCHAR(255) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY phone VARCHAR(30) NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      MODIFY address VARCHAR(255) NULL
    `);

    // Suppression des colonnes ajoutées par cette migration.
    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN suspensionReason
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN suspendedAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN activatedAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN trialEndsAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN trialStartedAt
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      DROP COLUMN subscriptionStatus
    `);
  }
}