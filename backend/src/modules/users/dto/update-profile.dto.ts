/** DTO de `PUT /auth/profile`: todos los campos son opcionales. */
import {
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";
import { Trim } from "../../../common/validation/transforms";

/**
 * PUT /auth/profile (contrato §3.1, backend/README.md). Los campos de cada rol se controlan en UsersService:
 * cliente → ocupacion, ingreso_estimado, objetivo_financiero; asesor → matricula, especialidad, descripcion.
 */
export class UpdateProfileDto {
  @Trim()
  @IsString({ message: "El nombre es obligatorio." })
  @MinLength(2, { message: "El nombre debe tener al menos 2 caracteres." })
  @MaxLength(120, { message: "El nombre no puede superar los 120 caracteres." })
  nombre_completo!: string;

  @IsOptional()
  @Trim()
  @IsString({ message: "La biografía debe ser texto." })
  @MaxLength(500, {
    message: "La biografía no puede superar los 500 caracteres.",
  })
  biografia?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: "La ocupación debe ser texto." })
  @MaxLength(120, {
    message: "La ocupación no puede superar los 120 caracteres.",
  })
  ocupacion?: string;

  @IsOptional() // null limpia el valor
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: "El ingreso estimado debe ser un número." },
  )
  @Min(0, { message: "El ingreso estimado no puede ser negativo." })
  ingreso_estimado?: number | null;

  @IsOptional()
  @Trim()
  @IsString({ message: "El objetivo financiero debe ser texto." })
  @MaxLength(300, {
    message: "El objetivo financiero no puede superar los 300 caracteres.",
  })
  objetivo_financiero?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: "La matrícula debe ser texto." })
  @MaxLength(60, {
    message: "La matrícula no puede superar los 60 caracteres.",
  })
  matricula?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: "La especialidad debe ser texto." })
  @MaxLength(120, {
    message: "La especialidad no puede superar los 120 caracteres.",
  })
  especialidad?: string;

  @IsOptional()
  @Trim()
  @IsString({ message: "La descripción debe ser texto." })
  @MaxLength(500, {
    message: "La descripción no puede superar los 500 caracteres.",
  })
  descripcion?: string;
}
