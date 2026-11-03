import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

// Définit les données nécessaires à l'inscription.
export class RegisterDto {
  // Informations personnelles.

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

  // Mot de passe sécurisé.
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire.' })
  @MinLength(12, {
    message: 'Le mot de passe doit contenir au moins 12 caractères.',
  })
  @MaxLength(128, {
    message: 'Le mot de passe ne doit pas dépasser 128 caractères.',
  })
  motDePasse: string;

  // Informations de l'entreprise.

  @IsString()
  @IsNotEmpty({ message: "Le nom de l'entreprise est obligatoire." })
  @MaxLength(150)
  nomEntreprise: string;

  @IsString()
  @IsNotEmpty({ message: "L'identifiant de l'entreprise est obligatoire." })
  @MaxLength(100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      "L'identifiant doit contenir uniquement des lettres minuscules, chiffres et tirets.",
  })
  slugEntreprise: string;
}