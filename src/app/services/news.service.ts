import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../environment';
import { News } from '../domain/News';

@Injectable({ providedIn: 'root' })
export class NewsService {
  private apiUrlCreateNews = `${environment.API_URL}news/create`;
  private apiUrlAddImage = `${environment.API_URL}news/assignImage`;

  constructor(private http: HttpClient) {}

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