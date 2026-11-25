import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateKycDocuments1793897878438
  implements MigrationInterface
{
  name = 'CreateKycDocuments1793897878438';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`kyc_documents\` (
        \`id\` varchar(36) NOT NULL,
        \`companyId\` varchar(36) NOT NULL,
        \`documentType\` varchar(30) NOT NULL,
        \`originalName\` varchar(255) NOT NULL,
        \`storageKey\` varchar(500) NOT NULL,
        \`mimeType\` varchar(100) NOT NULL,
        \`fileSize\` bigint UNSIGNED NOT NULL,
        \`sha256\` varchar(64) NOT NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        INDEX \`IDX_61432483ccf8309b018cc7d4ce\` (\`companyId\`, \`documentType\`),
        UNIQUE INDEX \`IDX_0e728e15b52cdc26018bb05b89\` (\`storageKey\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      ALTER TABLE \`kyc_documents\`
      ADD CONSTRAINT \`FK_08bf3da5b5b73ba185e7dcb5fce\`
      FOREIGN KEY (\`companyId\`)
      REFERENCES \`companies\`(\`id\`)
      ON DELETE CASCADE
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`kyc_documents\`
      DROP FOREIGN KEY \`FK_08bf3da5b5b73ba185e7dcb5fce\`
    `);

    await queryRunner.query(`DROP TABLE \`kyc_documents\``);
  }
}