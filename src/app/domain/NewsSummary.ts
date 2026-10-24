/**
 * Conteo de las noticias propias por estado, para la pagina principal (UC-A08).
 */
export interface NewsSummary {
  vigentes: number;
  programadas: number;
  vencidas: number;
  ocultas: number;
  total: number;
}
