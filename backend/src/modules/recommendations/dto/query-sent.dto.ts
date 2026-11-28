/** DTO de la query de recomendaciones enviadas. */
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsUUID, Max, Min } from "class-validator";

/** Query de GET /recommendations/sent (contrato §3.5, backend/README.md). */
export class QuerySentRecommendationsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "El límite debe ser un número entero." })
  @Min(1, { message: "El límite debe ser al menos 1." })
  @Max(100, { message: "El límite no puede superar 100." })
  limite?: number;

  @IsOptional()
  @IsUUID(undefined, { message: "El cliente no existe." })
  cliente_id?: string;
}
