import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Role } from '../roles/role.entity';

// Représente un utilisateur appartenant à une base d'entreprise.
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Informations personnelles.
  @Column({ length: 100 })
  prenom: string;

  @Column({ length: 100 })
  nom: string;

  @Column({ length: 150, unique: true })
  email: string;

  // Mot de passe sécurisé avec Argon2id.
  @Column({ select: false })
  motDePasse: string;

  @Column({ nullable: true, length: 30 })
  telephone: string;

  @Column({ default: true })
  estActif: boolean;

  // Rôle attribué à l'utilisateur.
  @ManyToOne(() => Role, { nullable: false })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  // Identifiant de l'entreprise propriétaire de cet utilisateur.
  @Column({ type: 'char', length: 36 })
  entrepriseId: string;

  // Dates de création et de modification.
  @CreateDateColumn()
  dateCreation: Date;

  @UpdateDateColumn()
  dateModification: Date;
}