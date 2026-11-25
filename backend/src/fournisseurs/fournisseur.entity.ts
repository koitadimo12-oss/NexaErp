import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum TypeFournisseur {
  PARTICULIER = 'PARTICULIER',
  ENTREPRISE = 'ENTREPRISE',
}

@Entity('fournisseurs')
export class Fournisseur {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: TypeFournisseur,
    default: TypeFournisseur.ENTREPRISE,
  })
  typeFournisseur: TypeFournisseur;

  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  prenom: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  raisonSociale: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  telephone: string | null;

  @Column({ type: 'text', nullable: true })
  adresse: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  ville: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  pays: string | null;

  @Column({ type: 'boolean', default: true })
  estActif: boolean;

  @Column({ type: 'char', length: 36 })
  entrepriseId: string;

  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}