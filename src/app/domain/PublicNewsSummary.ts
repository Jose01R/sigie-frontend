/**
 * Resumen ligero de una noticia publica para tarjetas y catalogo (UC-P01, UC-P02).
 * Expone identificador, titulo, extracto, imagen, fecha, categorias y recintos.
 */
export interface PublicNewsSummary {
  newsId: number;
  id?: number;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  publicationDate: string;
  categories: string[];
  universityBranches: string[];
  branches?: string[];
}
