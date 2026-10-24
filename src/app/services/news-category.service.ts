import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { environment } from '../../environment';
import { NewsCategory } from '../domain/NewsCategory';
import { NewsCategoryResumen } from '../domain/NewsCategoryResumen';

/**
 * Acceso a la API de categorias de noticias.
 *
 * Reune la gestion administrativa (UC-A07: listar con conteo, crear, renombrar,
 * eliminar) y la consulta simple que alimenta el selector del formulario de
 * registrar noticia (UC-A03).
 *
 * Las mutaciones (POST/PUT/DELETE) exigen el token CSRF en la cabecera
 * X-XSRF-TOKEN. Como el backend esta en otro origen (localhost:8084), Angular no
 * adjunta el token automaticamente, asi que se replica el patron de AuthService:
 * pedir /login/csrf, leer la cookie XSRF-TOKEN y mandarla en la cabecera.
 */
@Injectable({ providedIn: 'root' })
export class NewsCategoryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.API_URL}newsCategories`;
  private csrfUrl = `${environment.API_URL}login/csrf`;

  // GET devuelve 204 (cuerpo vacio) cuando no hay categorias -> se normaliza a [].
  list(): Observable<NewsCategoryResumen[]> {
    return this.http
      .get<NewsCategoryResumen[]>(this.apiUrl, { withCredentials: true })
      .pipe(map(categories => categories ?? []));
  }

  // Lista simple para el selector de categorias de UC-A03 (devuelve la respuesta
  // completa para distinguir 200 de 204).
  findAll(): Observable<HttpResponse<NewsCategory[]>> {
    return this.http.get<NewsCategory[]>(this.apiUrl, { observe: 'response', withCredentials: true });
  }

  create(name: string): Observable<NewsCategoryResumen> {
    return this.withCsrf(headers =>
      this.http.post<NewsCategoryResumen>(this.apiUrl, { name }, { withCredentials: true, headers }));
  }

  rename(id: number, name: string): Observable<NewsCategoryResumen> {
    return this.withCsrf(headers =>
      this.http.put<NewsCategoryResumen>(`${this.apiUrl}/${id}`, { name }, { withCredentials: true, headers }));
  }

  delete(id: number): Observable<void> {
    return this.withCsrf(headers =>
      this.http.delete<void>(`${this.apiUrl}/${id}`, { withCredentials: true, headers }));
  }

  // Obtiene el token CSRF y ejecuta la peticion mutante con la cabecera puesta.
  private withCsrf<T>(request: (headers: HttpHeaders) => Observable<T>): Observable<T> {
    return this.http.get<void>(this.csrfUrl, { withCredentials: true }).pipe(
      switchMap(() => {
        const token = this.readCookie('XSRF-TOKEN');
        if (!token) {
          return throwError(() => new Error('No se recibió el token CSRF'));
        }
        const headers = new HttpHeaders({ 'X-XSRF-TOKEN': decodeURIComponent(token) });
        return request(headers);
      }),
    );
  }

  private readCookie(name: string): string | null {
    const cookie = document.cookie
      .split(';')
      .map(value => value.trim())
      .find(value => value.startsWith(`${name}=`));

    return cookie ? cookie.substring(name.length + 1) : null;
  }
}
