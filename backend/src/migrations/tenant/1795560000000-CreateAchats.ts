import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAchats1795560000000 implements MigrationInterface {
  name = 'CreateAchats1795560000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`achats\` (
        \`id\` char(36) NOT NULL,
        \`fournisseurId\` char(36) NOT NULL,
        \`reference\` varchar(50) NOT NULL,
        \`dateAchat\` date NOT NULL,
        \`montantTotal\` decimal(12,2) NOT NULL DEFAULT '0.00',
        \`statut\` enum('EN_ATTENTE','RECU','ANNULE') NOT NULL DEFAULT 'EN_ATTENTE',
        \`entrepriseId\` char(36) NOT NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_achats_reference\` (\`reference\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      CREATE TABLE \`lignes_achat\` (
        \`id\` char(36) NOT NULL,
        \`achatId\` char(36) NOT NULL,
        \`productId\` char(36) NOT NULL,
        \`quantite\` int NOT NULL,
        \`prixUnitaire\` decimal(12,2) NOT NULL,
        \`sousTotal\` decimal(12,2) NOT NULL,
        \`entrepriseId\` char(36) NOT NULL,
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      ALTER TABLE \`lignes_achat\`
      ADD CONSTRAINT \`FK_lignes_achat_achat\`
      FOREIGN KEY (\`achatId\`) REFERENCES \`achats\`(\`id\`)
      ON DELETE CASCADE ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`lignes_achat\`
      DROP FOREIGN KEY \`FK_lignes_achat_achat\`
    `);

    await queryRunner.query(`DROP TABLE \`lignes_achat\``);
    await queryRunner.query(`DROP TABLE \`achats\``);
  }
}