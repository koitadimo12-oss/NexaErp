import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  IsNotEmpty,
  Matches,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le prénom ne peut pas être vide.' })
  @MaxLength(100)
  prenom?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le nom ne peut pas être vide.' })
  @MaxLength(100)
  nom?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Adresse e-mail invalide.' })
  @IsNotEmpty({ message: "L'adresse e-mail ne peut pas être vide." })
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le téléphone ne peut pas être vide.' })
  @MaxLength(30)
  telephone?: string;

  @IsOptional()
  @IsUUID('4', { message: 'Identifiant de rôle invalide.' })
  roleId?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe ne peut pas être vide.' })
  @MinLength(12, {
    message: 'Le mot de passe doit contenir au moins 12 caractères.',
  })
  @MaxLength(128)
  @Matches(/\S/, {
    message: 'Le mot de passe ne peut pas contenir uniquement des espaces.',
  })
  motDePasse?: string;
}