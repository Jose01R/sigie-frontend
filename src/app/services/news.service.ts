import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../environment';
import { News } from '../domain/News';
import { NewsFilterParams } from '../domain/NewsFilterParams';
import { NewsListItem } from '../domain/NewsListItem';
import { NewsPage } from '../domain/NewsPage';
import { NewsSummary } from '../domain/NewsSummary';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private apiUrlNews = `${environment.API_URL}news`;
  private apiUrlCreateNews = `${environment.API_URL}news/create`;
  private apiUrlAddImage = `${environment.API_URL}news/assignImage`;

  constructor(private http: HttpClient) {}

  // Listado paginado de las noticias propias (UC-A01, UC-A02). Permite consultar activas o papelera (UC-A09) y filtros multicriterio.
  getMyNews(page: number, active: boolean = true, filters?: Partial<NewsFilterParams>): Observable<NewsPage> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('active', String(active));

    if (filters) {
      if (filters.title && filters.title.trim()) {
        params = params.set('title', filters.title.trim());
      }
      if (filters.categoryId !== undefined && filters.categoryId !== null && filters.categoryId > 0) {
        params = params.set('categoryId', String(filters.categoryId));
      }
      if (filters.branchId !== undefined && filters.branchId !== null && filters.branchId > 0) {
        params = params.set('branchId', String(filters.branchId));
      }
      if (filters.startDate) {
        params = params.set('startDate', filters.startDate);
      }
      if (filters.endDate) {
        params = params.set('endDate', filters.endDate);
      }
      if (filters.state && filters.state.trim() && filters.state !== 'TODOS') {
        params = params.set('state', filters.state.trim());
      }
      if (filters.size && filters.size > 0) {
        params = params.set('size', String(filters.size));
      }
    }

    return this.http.get<NewsPage>(this.apiUrlNews, {
      params,
      withCredentials: true,
    });
  }

  // Resumen por estado y noticias recientes para el dashboard admin (UC-A08).
  getSummary(): Observable<NewsSummary> {
    return this.http.get<NewsSummary>(`${this.apiUrlNews}/admin/dashboard/summary`, { withCredentials: true });
  }

  getAdminDashboardSummary(): Observable<NewsSummary> {
    return this.getSummary();
  }

  // Consulta por ID para precarga de formulario de edicion (UC-A04).
  getNewsById(newsId: number): Observable<NewsListItem> {
    return this.http.get<NewsListItem>(`${this.apiUrlNews}/${newsId}`, { withCredentials: true });
  }

  // Modificacion integral de noticia (UC-A04).
  updateNews(newsId: number, news: News, image?: File | null): Observable<HttpResponse<NewsListItem>> {
    if (image) {
      const formData = new FormData();
      formData.append('news', new Blob([JSON.stringify(news)], { type: 'application/json' }));
      formData.append('image', image);
      return this.withCsrfToken(headers =>
        this.http.put<NewsListItem>(`${this.apiUrlNews}/${newsId}`, formData, {
          observe: 'response',
          withCredentials: true,
          headers,
        }),
      );
    }
    return this.withCsrfToken(headers =>
      this.http.put<NewsListItem>(`${this.apiUrlNews}/${newsId}`, news, {
        observe: 'response',
        withCredentials: true,
        headers,
      }),
    );
  }

  createNews(news: News): Observable<HttpResponse<number>> {
    return this.withCsrfToken(headers =>
      this.http.post<number>(this.apiUrlCreateNews, news, {
        observe: 'response',
        withCredentials: true,
        headers,
      }),
    );
  }

  addImage(image: File, idNews: number): Observable<HttpResponse<string>> {
    const body = new FormData();
    body.append('image', image);
    body.append('idNews', String(idNews));

    return this.withCsrfToken(headers =>
      this.http.post(this.apiUrlAddImage, body, {
        observe: 'response',
        responseType: 'text',
        withCredentials: true,
        headers,
      }),
    );
  }

  // Alternar o actualizar visibilidad de una noticia (UC-A05).
  toggleVisibility(newsId: number, visible?: boolean): Observable<HttpResponse<NewsListItem>> {
    const url =
      visible !== undefined
        ? `${this.apiUrlNews}/${newsId}/visibility?visible=${visible}`
        : `${this.apiUrlNews}/${newsId}/visibility`;

    return this.withCsrfToken(headers =>
      this.http.patch<NewsListItem>(url, {}, {
        observe: 'response',
        withCredentials: true,
        headers,
      }),
    );
  }

  // Borrado logico de una noticia (UC-A06, active = false).
  deleteNews(newsId: number): Observable<HttpResponse<void>> {
    return this.withCsrfToken(headers =>
      this.http.delete<void>(`${this.apiUrlNews}/${newsId}`, {
        observe: 'response',
        withCredentials: true,
        headers,
      }),
    );
  }

  // Restauracion de una noticia eliminada (UC-A09, active = true, visible = false por S11).
  restoreNews(newsId: number): Observable<HttpResponse<NewsListItem>> {
    return this.withCsrfToken(headers =>
      this.http.patch<NewsListItem>(`${this.apiUrlNews}/${newsId}/restore`, {}, {
        observe: 'response',
        withCredentials: true,
        headers,
      }),
    );
  }

  private withCsrfToken<T>(
    request: (headers: HttpHeaders) => Observable<HttpResponse<T>>,
  ): Observable<HttpResponse<T>> {
    const token = document.cookie
      .split(';')
      .map(value => value.trim())
      .find(value => value.startsWith('XSRF-TOKEN='))
      ?.substring('XSRF-TOKEN='.length);

    if (!token) {
      return throwError(() => new Error('No se recibió el token CSRF'));
    }

    const headers = new HttpHeaders({
      'X-XSRF-TOKEN': decodeURIComponent(token),
    });

    return request(headers);
  }
}