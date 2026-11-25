import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum StatutAchat {
  EN_ATTENTE = 'EN_ATTENTE',
  RECU = 'RECU',
  ANNULE = 'ANNULE',
}

@Entity('achats')
export class Achat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'char', length: 36 })
  fournisseurId: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  reference: string;

  @Column({ type: 'date' })
  dateAchat: Date;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0,
  })
  montantTotal: number;

  @Column({
    type: 'enum',
    enum: StatutAchat,
    default: StatutAchat.EN_ATTENTE,
  })
  statut: StatutAchat;

  @Column({ type: 'char', length: 36 })
  entrepriseId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}