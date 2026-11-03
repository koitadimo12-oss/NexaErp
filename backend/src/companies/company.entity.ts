
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ unique: true, length: 100 })
  slug: string;

  // Nom de la base de données propre à l'entreprise.
  @Column({ unique: true, length: 100 })
  databaseName: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true, length: 30 })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ default: 'fr', length: 5 })
  language: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

