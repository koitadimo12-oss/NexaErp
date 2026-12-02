import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

// Statuts d'un paiement.
export enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

// Moyens de paiement acceptés.
export enum PaymentMethod {
  WAVE = 'WAVE',
  ORANGE_MONEY = 'ORANGE_MONEY',
  VISA = 'VISA',
  MASTERCARD = 'MASTERCARD',
}

// Formules d'abonnement NexaERP.
export enum SubscriptionPlan {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

// Entité représentant un paiement d'abonnement.
@Entity('payments')
@Index(['orderId'], { unique: true })
@Index('UQ_payments_provider_transaction', ['provider', 'providerTransactionId'], { unique: true })
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Identifiant de l'entreprise cliente.
  @Column({ type: 'char', length: 36 })
  entrepriseId: string;

  // Identifiant de commande NexaERP.
  @Column({ type: 'varchar', length: 100 })
  orderId: string;

  // Identifiant de transaction chez le prestataire.
  @Column({ type: 'varchar', length: 150, nullable: true })
  providerTransactionId: string | null;

  // Prestataire de paiement utilisé.
  @Column({ type: 'varchar', length: 50, default: 'NABOOPAY' })
  provider: string;

  // Moyen de paiement utilisé.
  @Column({
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  paymentMethod: PaymentMethod | null;

  // Formule d'abonnement choisie.
  @Column({
    type: 'enum',
    enum: SubscriptionPlan,
    default: SubscriptionPlan.MONTHLY,
  })
  plan: SubscriptionPlan;

  // Montant payé ou à payer.
  @Column({ type: 'int' })
  amount: number;

  // Devise.
  @Column({ type: 'varchar', length: 3, default: 'XOF' })
  currency: string;

  // Statut de la transaction.
  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  // URL de paiement générée par le prestataire.
  @Column({ type: 'text', nullable: true })
  checkoutUrl: string | null;

  // Référence de paiement éventuelle.
  @Column({ type: 'varchar', length: 150, nullable: true })
  paymentReference: string | null;

  // Date de confirmation du paiement.
  @Column({ type: 'datetime', nullable: true })
  paidAt: Date | null;

  // Date de création.
  @CreateDateColumn()
  createdAt: Date;

  // Date de modification.
  @UpdateDateColumn()
  updatedAt: Date;
}