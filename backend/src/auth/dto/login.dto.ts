import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';

// Définit les données nécessaires à la connexion.
export class LoginDto {
  @IsEmail({}, { message: 'Adresse e-mail invalide.' })
  @IsNotEmpty({ message: "L'adresse e-mail est obligatoire." })
  @MaxLength(150)
  email: string;

  // Vérifie le mot de passe.
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire.' })
  @MinLength(12, {
    message: 'Le mot de passe doit contenir au moins 12 caractères.',
  })
  @MaxLength(128, {
    message: 'Le mot de passe ne doit pas dépasser 128 caractères.',
  })
  motDePasse: string;

  // Identifie l'entreprise de l'utilisateur.
  @IsString()
  @IsNotEmpty({ message: "L'identifiant de l'entreprise est obligatoire." })
  @MaxLength(100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      "L'identifiant doit contenir uniquement des lettres minuscules, chiffres et tirets.",
  })
  slugEntreprise: string;
}