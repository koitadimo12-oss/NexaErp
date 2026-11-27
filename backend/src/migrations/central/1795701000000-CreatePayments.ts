import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePaymentsCentral1795701000000
  implements MigrationInterface
{
  name = 'CreatePaymentsCentral1795701000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE payments (
        id CHAR(36) NOT NULL,
        entrepriseId CHAR(36) NOT NULL,
        orderId VARCHAR(100) NOT NULL,
        providerTransactionId VARCHAR(150) NULL,
        provider VARCHAR(50) NOT NULL DEFAULT 'NABOOPAY',
        paymentMethod ENUM(
          'WAVE',
          'ORANGE_MONEY',
          'VISA',
          'MASTERCARD'
        ) NULL,
        amount INT NOT NULL,
        currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
        status ENUM(
          'PENDING',
          'SUCCESS',
          'FAILED',
          'CANCELLED',
          'REFUNDED'
        ) NOT NULL DEFAULT 'PENDING',
        checkoutUrl TEXT NULL,
        paymentReference VARCHAR(150) NULL,
        paidAt DATETIME NULL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY UQ_payments_orderId (orderId),
        INDEX IDX_payments_entrepriseId (entrepriseId)
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE payments
    `);
  }
}