import { PublicNewsSummary } from './PublicNewsSummary';

/**
 * Respuesta paginada de la consulta publica de noticias (UC-P01, UC-P02).
 * Incluye la lista de tarjetas de noticias y los metadatos de navegacion.
 */
export interface PublicPageResponse<T = PublicNewsSummary> {
  content: T[];
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
}
