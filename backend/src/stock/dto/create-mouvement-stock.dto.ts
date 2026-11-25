import {
  IsString,
  IsInt,
  IsIn,
  IsOptional,
  IsNotEmpty,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateMouvementStockDto {
  @IsIn(['ENTREE', 'SORTIE', 'AJUSTEMENT'])
  type: string;

  @IsInt()
  @Min(0)
  quantite: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  motif?: string;
}