
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuperAdmins1793993643200
  implements MigrationInterface
{
  name = 'CreateSuperAdmins1793993643200';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`super_admins\` (
        \`id\` varchar(36) NOT NULL,
        \`email\` varchar(150) NOT NULL,
        \`passwordHash\` varchar(255) NOT NULL,
        \`name\` varchar(150) NOT NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`lastLoginAt\` datetime NULL,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
          ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`IDX_super_admins_email\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE \`super_admins\`');
  }
}
