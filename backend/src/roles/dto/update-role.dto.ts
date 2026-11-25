import {
  IsArray,
  IsString,
  Matches,
  MaxLength,
  ArrayUnique,
  ValidateIf,
  IsNotEmpty,
} from 'class-validator';

// Données facultatives pour modifier un rôle.
export class UpdateRoleDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  @Matches(/^[A-Z][A-Z0-9_]*$/, {
    message: 'Le code doit être en majuscules et sans espaces.',
  })
  code?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  permissions?: string[];
}