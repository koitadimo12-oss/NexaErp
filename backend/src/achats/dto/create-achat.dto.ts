import {
  IsUUID,
  IsString,
  IsNotEmpty,
  MaxLength,
  IsDateString,
  IsArray,
  ArrayMinSize,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateLigneAchatDto } from './create-ligne-achat.dto';

export class CreateAchatDto {
  @IsUUID()
  fournisseurId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  reference: string;

  @IsDateString()
  dateAchat: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateLigneAchatDto)
  lignes: CreateLigneAchatDto[];
}