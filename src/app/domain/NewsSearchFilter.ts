/**
 * Parametros de busqueda y filtrado para el catalogo publico de noticias (UC-P02).
 * Soporta filtro por titulo, categoria, recinto, rango de fechas y paginacion.
 */
export interface NewsSearchFilter {
  title?: string;
  categoryId?: number | null;
  branchId?: number | null;
  universityBranchId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  page?: number;
  size?: number;
}
