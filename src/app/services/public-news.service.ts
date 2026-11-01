import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environment';
import { PublicNewsDetail } from '../domain/PublicNewsDetail';
import { PublicNewsItem } from '../domain/PublicNewsItem';
import { UniversityBranch } from '../domain/UniversityBranch';

/**
 * Acceso a la API publica de noticias (vista publica, Fase 3). Son lecturas
 * anonimas: no envian credenciales ni token CSRF, a diferencia del admin.
 */
@Injectable({ providedIn: 'root' })
export class PublicNewsService {
  private http = inject(HttpClient);
  private apiUrl = environment.API_URL;

  // Portada publica: ultimas noticias vigentes (UC-P04), opcionalmente por recinto.
  getHome(branchId?: number | null): Observable<PublicNewsItem[]> {
    let params = new HttpParams();
    if (branchId !== undefined && branchId !== null && branchId > 0) {
      params = params.set('branchId', String(branchId));
    }
    return this.http.get<PublicNewsItem[]>(`${this.apiUrl}public/home`, { params });
  }

  // Recintos para el selector de la vista publica (UC-P04 A2).
  getBranches(): Observable<UniversityBranch[]> {
    return this.http.get<UniversityBranch[]>(`${this.apiUrl}public/branches`);
  }

  // Detalle de una noticia vigente (UC-P03). Si no esta disponible, el backend
  // responde 404 y el componente muestra el mensaje generico (A1).
  getDetail(newsId: number): Observable<PublicNewsDetail> {
    return this.http.get<PublicNewsDetail>(`${this.apiUrl}public/news/${newsId}`);
  }

  // El backend entrega la imagen como ruta relativa (public/images/...); aqui se
  // arma la URL absoluta contra el host del API.
  imageSrc(imageUrl: string | null): string | null {
    if (!imageUrl) {
      return null;
    }
    return `${this.apiUrl}${imageUrl}`;
  }
}
