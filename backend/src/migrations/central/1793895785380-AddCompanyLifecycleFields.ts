import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompanyLifecycleFields1793895785380
  implements MigrationInterface
{
  name = 'AddCompanyLifecycleFields1793895785380';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE companies
      ADD status varchar(20) NOT NULL DEFAULT 'ACTIVE'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD kycStatus varchar(20) NOT NULL DEFAULT 'NOT_SUBMITTED'
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD kycSubmittedAt datetime NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD kycValidatedAt datetime NULL
    `);

    await queryRunner.query(`
      ALTER TABLE companies
      ADD kycRejectionReason text NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE companies DROP COLUMN kycRejectionReason`,
    );

    await queryRunner.query(
      `ALTER TABLE companies DROP COLUMN kycValidatedAt`,
    );

    await queryRunner.query(
      `ALTER TABLE companies DROP COLUMN kycSubmittedAt`,
    );

    await queryRunner.query(
      `ALTER TABLE companies DROP COLUMN kycStatus`,
    );

    await queryRunner.query(
      `ALTER TABLE companies DROP COLUMN status`,
    );
  }
}