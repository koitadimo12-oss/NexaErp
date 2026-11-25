import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('mouvements_stock')
export class MouvementStock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  stockId: string;

  @Column({
    type: 'enum',
    enum: ['ENTREE', 'SORTIE', 'AJUSTEMENT'],
  })
  type: string;

  @Column({ type: 'int' })
  quantite: number;

  @Column({ type: 'int' })
  ancienneQuantite: number;

  @Column({ type: 'int' })
  nouvelleQuantite: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  motif: string | null;

  @Column({ type: 'uuid' })
  entrepriseId: string;

  @CreateDateColumn()
  createdAt: Date;
}