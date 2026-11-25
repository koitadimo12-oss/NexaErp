
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nom: string;

  @Column({ unique: true, length: 50 })
  reference: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  prixAchat: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  prixVente: number;

  @Column({ type: 'uuid', nullable: true })
  categorieId: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'uuid' })
  entrepriseId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
