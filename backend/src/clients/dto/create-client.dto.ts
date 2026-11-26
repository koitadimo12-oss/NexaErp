import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { TypeClient } from '../client.entity';

export class CreateClientDto {
  @IsOptional()
  @IsEnum(TypeClient, {
    message: 'Type de client invalide.',
  })
  typeClient?: TypeClient;

  @IsString()
  @IsNotEmpty({
    message: 'Le nom est obligatoire.',
  })
  @MaxLength(100)
  nom: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  prenom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  raisonSociale?: string;

  @IsOptional()
  @IsEmail({}, {
    message: 'Adresse e-mail invalide.',
  })
  @MaxLength(150)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  telephone?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  ville?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  pays?: string;
}