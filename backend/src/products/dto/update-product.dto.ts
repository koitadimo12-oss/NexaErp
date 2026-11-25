import {
  IsOptional,
  IsString,
  IsNotEmpty,
  MaxLength,
  IsNumber,
  Min,
  IsBoolean,
} from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  reference?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  prixAchat?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  prixVente?: number;

  @IsOptional()
  @IsString()
  categorieId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}