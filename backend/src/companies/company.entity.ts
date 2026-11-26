import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

// Statut administratif de l'entreprise.
export enum CompanyStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  SUSPENDED = 'SUSPENDED',
}

// Statut du dossier KYC.
export enum KycStatus {
  NOT_SUBMITTED = 'NOT_SUBMITTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

// Statut de l'abonnement.
export enum SubscriptionStatus {
  NOT_STARTED = 'NOT_STARTED',
  TRIAL = 'TRIAL',
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ unique: true, length: 100 })
  slug: string;

  @Column({ unique: true, length: 64 })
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
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.ACTIVE,
  })
  status: CompanyStatus;

  // Informations relatives au dossier KYC.
  @Column({
    type: 'enum',
    enum: KycStatus,
    default: KycStatus.NOT_SUBMITTED,
  })
  kycStatus: KycStatus;

  @Column({ type: 'datetime', nullable: true })
  kycSubmittedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  kycValidatedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  kycRejectionReason: string | null;

  // Statut de l'abonnement.
  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.NOT_STARTED,
  })
  subscriptionStatus: SubscriptionStatus;

  // Dates de la période d'essai gratuite.
  @Column({ type: 'datetime', nullable: true })
  trialStartedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  trialEndsAt: Date | null;
    // Informations de l'abonnement payant.
  @Column({ type: 'datetime', nullable: true })
  subscriptionStartedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  subscriptionEndsAt: Date | null;

  // Confirmation manuelle du paiement.
  @Column({ type: 'datetime', nullable: true })
  paymentConfirmedAt: Date | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  paymentReference: string | null;

  // Date de première activation de l'entreprise.
  @Column({ type: 'datetime', nullable: true })
  activatedAt: Date | null;

  // Informations relatives à une suspension.
  @Column({ type: 'datetime', nullable: true })
  suspendedAt: Date | null;

  @Column({ type: 'text', nullable: true })
  suspensionReason: string | null;

  // Contrôle général de l'accès à l'entreprise.
  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}