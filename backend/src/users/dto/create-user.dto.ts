import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty({ message: 'Le prénom est obligatoire.' })
  @MaxLength(100)
  prenom: string;

  @IsString()
  @IsNotEmpty({ message: 'Le nom est obligatoire.' })
  @MaxLength(100)
  nom: string;

  @IsEmail({}, { message: 'Adresse e-mail invalide.' })
  @IsNotEmpty({ message: "L'adresse e-mail est obligatoire." })
  @MaxLength(150)
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire.' })
  @MinLength(12, {
    message: 'Le mot de passe doit contenir au moins 12 caractères.',
  })
  @MaxLength(128)
  @Matches(/\S/, {
    message: 'Le mot de passe ne peut pas contenir uniquement des espaces.',
  })
  motDePasse: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Le téléphone ne peut pas être vide.' })
  @MaxLength(30)
  telephone?: string;

  @IsUUID('4', { message: 'Identifiant de rôle invalide.' })
  @IsNotEmpty({ message: 'Le rôle est obligatoire.' })
  roleId: string;
}