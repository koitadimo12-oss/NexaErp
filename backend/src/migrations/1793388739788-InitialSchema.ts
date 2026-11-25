import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1793388739788 implements MigrationInterface {
    name = 'InitialSchema1793388739788'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`companies\` (\`id\` varchar(36) NOT NULL, \`name\` varchar(150) NOT NULL, \`slug\` varchar(100) NOT NULL, \`address\` varchar(255) NULL, \`phone\` varchar(30) NULL, \`email\` varchar(255) NULL, \`language\` varchar(5) NOT NULL DEFAULT 'fr', \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_b28b07d25e4324eee577de5496\` (\`slug\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`roles\` (\`id\` varchar(36) NOT NULL, \`nom\` varchar(100) NOT NULL, \`code\` varchar(100) NOT NULL, \`description\` text NULL, \`permissions\` json NULL, \`isSystem\` tinyint NOT NULL DEFAULT 0, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_f6d54f95c31b73fb1bdd8e91d0\` (\`code\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` varchar(36) NOT NULL, \`prenom\` varchar(100) NOT NULL, \`nom\` varchar(100) NOT NULL, \`email\` varchar(150) NOT NULL, \`motDePasse\` varchar(255) NOT NULL, \`telephone\` varchar(30) NULL, \`estActif\` tinyint NOT NULL DEFAULT 1, \`dateCreation\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`dateModification\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`entrepriseId\` varchar(36) NOT NULL, \`roleId\` varchar(36) NOT NULL, UNIQUE INDEX \`IDX_0826ba525747f7d1064b57b04a\` (\`entrepriseId\`, \`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_5a4aaf45cd87f7493e7e7fbf809\` FOREIGN KEY (\`entrepriseId\`) REFERENCES \`companies\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_368e146b785b574f42ae9e53d5e\` FOREIGN KEY (\`roleId\`) REFERENCES \`roles\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_368e146b785b574f42ae9e53d5e\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_5a4aaf45cd87f7493e7e7fbf809\``);
        await queryRunner.query(`DROP INDEX \`IDX_0826ba525747f7d1064b57b04a\` ON \`users\``);
        await queryRunner.query(`DROP TABLE \`users\``);
        await queryRunner.query(`DROP INDEX \`IDX_f6d54f95c31b73fb1bdd8e91d0\` ON \`roles\``);
        await queryRunner.query(`DROP TABLE \`roles\``);
        await queryRunner.query(`DROP INDEX \`IDX_b28b07d25e4324eee577de5496\` ON \`companies\``);
        await queryRunner.query(`DROP TABLE \`companies\``);
    }

}
