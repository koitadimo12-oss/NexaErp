import {
  IsUUID,
  IsInt,
  Min,
} from 'class-validator';

export class CreateStockDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(0)
  quantite: number;

  @IsInt()
  @Min(0)
  seuilAlerte: number;
}