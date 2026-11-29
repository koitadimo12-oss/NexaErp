import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSubscriptionPlanToPayments1795802246297
  implements MigrationInterface
{
  name = 'AddSubscriptionPlanToPayments1795802246297';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`payments\`
      ADD \`plan\` enum ('MONTHLY', 'YEARLY')
      NOT NULL DEFAULT 'MONTHLY'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`payments\`
      DROP COLUMN \`plan\`
    `);
  }
}