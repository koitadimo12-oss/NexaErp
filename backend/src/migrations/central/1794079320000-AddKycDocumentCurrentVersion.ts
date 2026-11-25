
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddKycDocumentCurrentVersion1794079320000
  implements MigrationInterface
{
  name = 'AddKycDocumentCurrentVersion1794079320000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ajoute le statut de version courante.
    await queryRunner.query(`
      ALTER TABLE \`kyc_documents\`
      ADD COLUMN \`isCurrent\` tinyint(1) NOT NULL DEFAULT 1
    `);

    // Conserve uniquement le document le plus récent de chaque type.
    await queryRunner.query(`
      UPDATE \`kyc_documents\` AS ancien
      INNER JOIN \`kyc_documents\` AS recent
        ON ancien.\`companyId\` = recent.\`companyId\`
        AND ancien.\`documentType\` = recent.\`documentType\`
        AND (
          ancien.\`createdAt\` < recent.\`createdAt\`
          OR (
            ancien.\`createdAt\` = recent.\`createdAt\`
            AND ancien.\`id\` < recent.\`id\`
          )
        )
      SET ancien.\`isCurrent\` = 0
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`kyc_documents\`
      DROP COLUMN \`isCurrent\`
    `);
  }
}
