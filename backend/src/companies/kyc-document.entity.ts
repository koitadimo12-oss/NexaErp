import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { Company } from './company.entity';

// Types de documents acceptés pour la vérification KYC.
export enum KycDocumentType {
  IDENTITY = 'IDENTITY',
  BUSINESS_LICENSE = 'BUSINESS_LICENSE',
  REGISTRATION_EXTRACT = 'REGISTRATION_EXTRACT',
}

@Entity('kyc_documents')
@Index(['companyId', 'documentType'])
export class KycDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

 @Column({ type: 'varchar', length: 36 })
companyId: string;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({
    type: 'varchar',
    length: 30,
  })
  documentType: KycDocumentType;

  // Nom original du fichier envoyé.
  @Column({ length: 255 })
  originalName: string;

  // Emplacement privé du fichier, jamais exposé publiquement.
  @Column({ length: 500, unique: true })
  storageKey: string;

  @Column({ length: 100 })
  mimeType: string;

  @Column({ type: 'bigint', unsigned: true })
  fileSize: number;

  // Empreinte permettant de vérifier l'intégrité du document.
  @Column({ length: 64 })
  sha256: string;

  // Indique si cette version est actuellement utilisée pour le KYC.
  @Column({ default: true })
  isCurrent: boolean;

  @CreateDateColumn()
  createdAt: Date;
}