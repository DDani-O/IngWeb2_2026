/** DTO del login. */
import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { TrimLowercase } from "../../../common/validation/transforms";

/** POST /auth/login (contrato §3.1, backend/README.md). */
export class LoginDto {
  @TrimLowercase()
  @IsEmail({}, { message: "El email no es válido." })
  email!: string;

  @IsString({ message: "La contraseña es obligatoria." })
  @IsNotEmpty({ message: "La contraseña es obligatoria." })
  password!: string;
}
