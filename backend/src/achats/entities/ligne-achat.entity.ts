import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('lignes_achat')
export class LigneAchat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  achatId: string;

  @Column({ type: 'uuid' })
  productId: string;

  @Column({ type: 'int' })
  quantite: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  prixUnitaire: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
  })
  sousTotal: number;

  @Column({ type: 'uuid' })
  entrepriseId: string;
}