/**
 * Noticia tal como la ve un visitante en la vista publica (UC-P01, UC-P04), tal
 * como la devuelve el backend. No incluye autor, visibilidad ni estado interno:
 * el contenido llega recortado como extracto (S15) y la imagen como URL publica.
 */
export interface PublicNewsItem {
  newsId: number;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  publicationDate: string;
  categories: string[];
  universityBranches: string[];
}
