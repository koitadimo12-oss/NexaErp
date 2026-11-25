import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSuperAdminOtpFields1794610800000
  implements MigrationInterface
{
  name = 'AddSuperAdminOtpFields1794610800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`super_admins\`
      ADD COLUMN \`otpHash\` varchar(255) NULL,
      ADD COLUMN \`otpExpiresAt\` datetime NULL,
      ADD COLUMN \`otpAttempts\` int NOT NULL DEFAULT 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`super_admins\`
      DROP COLUMN \`otpAttempts\`,
      DROP COLUMN \`otpExpiresAt\`,
      DROP COLUMN \`otpHash\`
    `);
  }
}