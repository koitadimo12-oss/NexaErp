import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class VerifyOtpDto {
  @IsEmail({}, { message: 'Adresse e-mail invalide.' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Le code OTP est obligatoire.' })
  @Length(6, 6, { message: 'Le code doit contenir 6 chiffres.' })
  @Matches(/^[0-9]{6}$/, {
    message: 'Le code OTP doit contenir uniquement des chiffres.',
  })
  code: string;
}