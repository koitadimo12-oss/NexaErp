import {
  IsUUID,
  IsOptional,
  IsArray,
  ValidateNested,
  IsInt,
  Min,
  IsString,
  ArrayMinSize,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLigneVenteDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  quantite: number;
}

export class CreateVenteDto {
  @IsUUID()
  clientId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateLigneVenteDto)
  lignes: CreateLigneVenteDto[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}