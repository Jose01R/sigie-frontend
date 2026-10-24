import { NewsListItem } from './NewsListItem';

/**
 * Pagina de noticias (UC-A01, RN-05): contenido mas metadatos de paginacion.
 */
export interface NewsPage {
  content: NewsListItem[];
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
}
