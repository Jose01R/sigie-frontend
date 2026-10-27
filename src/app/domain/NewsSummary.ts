import { NewsListItem } from './NewsListItem';

/**
 * Conteo de las noticias propias por estado y ultimas creadas/modificadas para la pagina principal (UC-A08).
 */
export interface NewsSummary {
  vigentes: number;
  programadas: number;
  vencidas: number;
  ocultas: number;
  total: number;
  recentNews?: NewsListItem[];
}
