import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFournisseurs1795030000000
  implements MigrationInterface {
  name = 'CreateFournisseurs1795030000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`fournisseurs\` (
        \`id\` varchar(36) NOT NULL,
        \`typeFournisseur\` enum('PARTICULIER','ENTREPRISE')
          NOT NULL DEFAULT 'ENTREPRISE',
        \`nom\` varchar(100) NOT NULL,
        \`prenom\` varchar(100) NULL,
        \`raisonSociale\` varchar(150) NULL,
        \`email\` varchar(150) NULL,
        \`telephone\` varchar(30) NULL,
        \`adresse\` text NULL,
        \`ville\` varchar(100) NULL,
        \`pays\` varchar(100) NULL,
        \`estActif\` tinyint NOT NULL DEFAULT 1,
        \`entrepriseId\` char(36) NOT NULL,
        \`dateCreation\` datetime(6)
          NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`dateModification\` datetime(6)
          NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
          ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`IDX_fournisseurs_entrepriseId\` (\`entrepriseId\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE \`fournisseurs\`');
  }
}
