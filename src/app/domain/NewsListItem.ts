/**
 * Fila del listado de noticias propias (UC-A01), tal como la devuelve el backend.
 * El estado viene calculado por el servidor.
 */
export interface NewsListItem {
  newsId: number;
  title: string;
  publicationDate: string;
  expirationDate: string | null;
  visible: boolean;
  image: string | null;
  state: 'VIGENTE' | 'PROGRAMADA' | 'VENCIDA' | 'OCULTA';
  categories: string[];
  universityBranches: string[];
  content?: string | null;
}
