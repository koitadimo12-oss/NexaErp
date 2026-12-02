import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

// États possibles d'une requête idempotente.
export type IdempotencyStatus = 'PROCESSING' | 'COMPLETED';

@Entity('idempotency_keys')
@Index(
  'IDX_idempotency_key_method_endpoint',
  ['key', 'method', 'endpoint'],
  { unique: true },
)
export class IdempotencyKey {
  @PrimaryColumn({ type: 'char', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 255 })
  key: string;

  @Column({ type: 'varchar', length: 10 })
  method: string;

  @Column({ type: 'varchar', length: 255 })
  endpoint: string;

  // Empreinte permettant de comparer les requêtes.
  @Column({ type: 'varchar', length: 64 })
  requestHash: string;

  // Résultat HTTP à retourner lors d'une répétition.
  @Column({ type: 'int', nullable: true })
  responseStatus: number | null;

  @Column({ type: 'json', nullable: true })
  responseBody: Record<string, unknown> | null;

  @Column({
    type: 'enum',
    enum: ['PROCESSING', 'COMPLETED'],
    default: 'PROCESSING',
  })
  status: IdempotencyStatus;

  @CreateDateColumn({ type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updatedAt: Date;
}