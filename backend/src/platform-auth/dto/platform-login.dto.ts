import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class PlatformLoginDto {
  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}