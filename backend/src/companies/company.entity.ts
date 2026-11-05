import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

// Statuts possibles d'une entreprise.
export enum CompanyStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
}

// Statuts de vérification KYC.
export enum KycStatus {
  NOT_SUBMITTED = 'NOT_SUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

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

  // Statut administratif de l'entreprise.
  @Column({
    type: 'varchar',
    length: 20,
    default: CompanyStatus.ACTIVE,
  })
  status: CompanyStatus;

  // Vérification des documents de l'entreprise.
  @Column({
    type: 'varchar',
    length: 20,
    default: KycStatus.NOT_SUBMITTED,
  })
  kycStatus: KycStatus;

  @Column({ type: 'datetime', nullable: true })
  kycSubmittedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  kycValidatedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  kycRejectionReason: string | null;

  // Conservé pour assurer la compatibilité avec l'authentification actuelle.
  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}