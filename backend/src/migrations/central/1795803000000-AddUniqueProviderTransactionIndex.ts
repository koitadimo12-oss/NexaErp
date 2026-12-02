import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueProviderTransactionIndex1795803000000
  implements MigrationInterface
{
  name = 'AddUniqueProviderTransactionIndex1795803000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX \`UQ_payments_provider_transaction\`
      ON \`payments\` (\`provider\`, \`providerTransactionId\`)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX \`UQ_payments_provider_transaction\`
      ON \`payments\`
    `);
  }
}
