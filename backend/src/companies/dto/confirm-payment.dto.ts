import {
  IsOptional,
  IsString,
  MaxLength,
  IsUUID,
} from 'class-validator';

export class ConfirmPaymentDto {
  @IsUUID()
  paymentId: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  paymentReference?: string;
}