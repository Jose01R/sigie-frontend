/**
 * Detalle de una noticia tal como lo ve un visitante (UC-P03), tal como lo
 * devuelve el backend. A diferencia del item de portada, trae el contenido
 * completo y el autor como nombre y rol institucional (S8), nunca su correo.
 */
export interface PublicNewsDetail {
  newsId: number;
  title: string;
  content: string;
  imageUrl: string | null;
  publicationDate: string;
  categories: string[];
  universityBranches: string[];
  authorName: string | null;
  authorRole: string | null;
}
