import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialCentralSchema1793653354039 implements MigrationInterface {
    name = 'InitialCentralSchema1793653354039'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`companies\` (\`id\` varchar(36) NOT NULL, \`name\` varchar(150) NOT NULL, \`slug\` varchar(100) NOT NULL, \`databaseName\` varchar(100) NOT NULL, \`address\` varchar(255) NULL, \`phone\` varchar(30) NULL, \`email\` varchar(255) NULL, \`language\` varchar(5) NOT NULL DEFAULT 'fr', \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_b28b07d25e4324eee577de5496\` (\`slug\`), UNIQUE INDEX \`IDX_9d3128c1846f1cafc6561d45d9\` (\`databaseName\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_9d3128c1846f1cafc6561d45d9\` ON \`companies\``);
        await queryRunner.query(`DROP INDEX \`IDX_b28b07d25e4324eee577de5496\` ON \`companies\``);
        await queryRunner.query(`DROP TABLE \`companies\``);
    }

}
