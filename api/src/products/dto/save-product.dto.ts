import { Transform, TransformFnParams } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const trimmed = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : (value as unknown);

const upperCode = (params: TransformFnParams): unknown => {
  const value = trimmed(params);
  return typeof value === 'string' ? value.toUpperCase() : value;
};

const upcAsText = (params: TransformFnParams): unknown => {
  const value = trimmed(params);
  return typeof value === 'number' ? String(value) : value;
};

/**
 * Datos para crear y para editar. Los campos de auditoría que envía el front
 * (dateAdded, addedBy...) y el token no se declaran: se descartan.
 * class-validator evalúa de abajo hacia arriba y se detiene en el primer error.
 */
export class SaveProductDto {
  @Transform(upcAsText)
  @Matches(/^\d{12}$/, { message: 'upcCode debe tener exactamente 12 dígitos' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  upcCode: string;

  @Transform(upperCode)
  @MaxLength(10, { message: 'categoryCode no es válido' })
  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode: string;

  @Transform(upperCode)
  @MaxLength(20, { message: 'subCategoryCode no es válido' })
  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode: string;

  @IsOptional()
  @Transform(trimmed)
  @MaxLength(255, { message: 'upcDescription admite hasta 255 caracteres' })
  @IsString({ message: 'upcDescription debe ser texto' })
  upcDescription?: string;
}
