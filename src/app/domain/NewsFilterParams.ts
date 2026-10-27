/**
 * Parametros de busqueda multicriterio y paginacion para el listado administrativo (UC-A02).
 */
export interface NewsFilterParams {
  page?: number;
  size?: number;
  active?: boolean;
  title?: string;
  categoryId?: number | null;
  branchId?: number | null;
  startDate?: string;
  endDate?: string;
  state?: string;
}
