import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../environment';
import { News } from '../domain/News';
import { NewsListItem } from '../domain/NewsListItem';
import { NewsPage } from '../domain/NewsPage';
import { NewsSummary } from '../domain/NewsSummary';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private apiUrlNews = `${environment.API_URL}news`;
  private apiUrlCreateNews = `${environment.API_URL}news/create`;
  private apiUrlAddImage = `${environment.API_URL}news/assignImage`;

  constructor(private http: HttpClient) {}

  // Listado paginado de las noticias propias (UC-A01). Permite consultar activas o papelera (UC-A09).
  getMyNews(page: number, active: boolean = true): Observable<NewsPage> {
    return this.http.get<NewsPage>(`${this.apiUrlNews}?page=${page}&active=${active}`, {
      withCredentials: true,
    });
  }

  // Resumen por estado para los contadores del home (UC-A08).
  getSummary(): Observable<NewsSummary> {
    return this.http.get<NewsSummary>(`${this.apiUrlNews}/summary`, { withCredentials: true });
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