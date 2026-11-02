import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environment';
import { NewsSearchFilter } from '../domain/NewsSearchFilter';
import { PublicNewsDetail } from '../domain/PublicNewsDetail';
import { PublicNewsItem } from '../domain/PublicNewsItem';
import { PublicNewsSummary } from '../domain/PublicNewsSummary';
import { PublicPageResponse } from '../domain/PublicPageResponse';
import { NewsCategory } from '../domain/NewsCategory';
import { UniversityBranch } from '../domain/UniversityBranch';

/**
 * Acceso a la API publica de noticias (vista publica, Fase 3). Son lecturas
 * anonimas: no envian credenciales ni token CSRF, a diferencia del admin.
 */
@Injectable({ providedIn: 'root' })
export class PublicNewsService {
  private http = inject(HttpClient);
  private apiUrl = environment.API_URL;

  // Consulta paginada y filtrada del catalogo publico de noticias (UC-P01, UC-P02).
  getNews(filters?: NewsSearchFilter): Observable<PublicPageResponse<PublicNewsSummary>> {
    let params = new HttpParams();
    if (filters) {
      if (filters.title && filters.title.trim().length > 0) {
        params = params.set('title', filters.title.trim());
      }
      if (filters.categoryId !== undefined && filters.categoryId !== null && filters.categoryId > 0) {
        params = params.set('categoryId', String(filters.categoryId));
      }
      const branchId = filters.branchId ?? filters.universityBranchId;
      if (branchId !== undefined && branchId !== null && branchId > 0) {
        params = params.set('branchId', String(branchId));
      }
      if (filters.startDate) {
        params = params.set('startDate', filters.startDate);
      }
      if (filters.endDate) {
        params = params.set('endDate', filters.endDate);
      }
      if (filters.page !== undefined && filters.page !== null && filters.page >= 0) {
        params = params.set('page', String(filters.page));
      }
      if (filters.size !== undefined && filters.size !== null && filters.size > 0) {
        params = params.set('size', String(filters.size));
      }
    }
    return this.http.get<PublicPageResponse<PublicNewsSummary>>(`${this.apiUrl}public/news`, { params });
  }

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

  // Categorias para el selector de busqueda publica (UC-P02).
  getCategories(): Observable<NewsCategory[]> {
    return this.http.get<NewsCategory[]>(`${this.apiUrl}public/categories`);
  }

  // Detalle de una noticia vigente (UC-P03). Si no esta disponible, el backend
  // responde 404 y el componente muestra el mensaje generico (A1).
  getDetail(newsId: number): Observable<PublicNewsDetail> {
    return this.http.get<PublicNewsDetail>(`${this.apiUrl}public/news/${newsId}`);
  }

  // El backend entrega la imagen como ruta relativa (/public/images/... o /uploads/imagesNews/...);
  // aqui se arma la URL absoluta contra el host del API de forma robusta.
  imageSrc(imageUrl: string | null): string | null {
    if (!imageUrl) {
      return null;
    }
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    const clean = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
    return `${this.apiUrl}${clean}`;
  }
}
