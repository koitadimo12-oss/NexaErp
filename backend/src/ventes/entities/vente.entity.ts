import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type VenteStatut = 'EN_ATTENTE' | 'VALIDEE' | 'ANNULEE';

@Entity('ventes')
export class Vente {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  reference: string;

  @Column({ type: 'uuid' })
  clientId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  montantTotal: number;

  @Column({
    type: 'enum',
    enum: ['EN_ATTENTE', 'VALIDEE', 'ANNULEE'],
    default: 'EN_ATTENTE',
  })
  statut: VenteStatut;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'uuid' })
  entrepriseId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}