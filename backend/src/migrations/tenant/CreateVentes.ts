import type { MigrationInterface, QueryRunner } from 'typeorm';
import { Table, TableForeignKey } from 'typeorm';

export class CreateVentes1764000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'ventes',
        columns: [
          {
            name: 'id',
            type: 'char',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'reference',
            type: 'varchar',
            length: '50',
            isUnique: true,
          },
          {
            name: 'clientId',
            type: 'char',
            length: '36',
          },
          {
            name: 'montantTotal',
            type: 'decimal',
            precision: 10,
            scale: 2,
            default: 0,
          },
          {
            name: 'statut',
            type: 'enum',
            enum: ['EN_ATTENTE', 'VALIDEE', 'ANNULEE'],
            default: "'EN_ATTENTE'",
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'entrepriseId',
            type: 'char',
            length: '36',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'lignes_vente',
        columns: [
          {
            name: 'id',
            type: 'char',
            length: '36',
            isPrimary: true,
          },
          {
            name: 'venteId',
            type: 'char',
            length: '36',
          },
          {
            name: 'productId',
            type: 'char',
            length: '36',
          },
          {
            name: 'quantite',
            type: 'int',
          },
          {
            name: 'prixUnitaire',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'totalLigne',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'lignes_vente',
      new TableForeignKey({
        columnNames: ['venteId'],
        referencedTableName: 'ventes',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('lignes_vente');
    await queryRunner.dropTable('ventes');
  }
}