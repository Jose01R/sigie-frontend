import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Observable, switchMap, throwError } from 'rxjs';
import { environment } from '../../environment';
import { Users } from '../domain/Users';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.API_URL}login`;
  private csrfUrl = `${this.apiUrl}/csrf`;

  constructor(private http: HttpClient) {}

  authenticator(username: string, password: string): Observable<HttpResponse<Users>> {
    const body = { username, password };

    return this.http.get<void>(this.csrfUrl, { withCredentials: true }).pipe(
      switchMap(() => {
        const token = this.readCookie('XSRF-TOKEN');

        if (!token) {
          return throwError(() => new Error('No se recibió el token CSRF'));
        }

        const headers = new HttpHeaders({
          'X-XSRF-TOKEN': decodeURIComponent(token),
        });

        return this.http.post<Users>(this.apiUrl, body, {
          observe: 'response',
          withCredentials: true,
          headers,
        });
      }),
    );
  }

  // Cierra la sesion en el backend (POST /logout requiere token CSRF).
  logout(): Observable<void> {
    const logoutUrl = `${environment.API_URL}logout`;

    return this.http.get<void>(this.csrfUrl, { withCredentials: true }).pipe(
      switchMap(() => {
        const token = this.readCookie('XSRF-TOKEN');
        const headers = token
          ? new HttpHeaders({ 'X-XSRF-TOKEN': decodeURIComponent(token) })
          : new HttpHeaders();

        return this.http.post<void>(logoutUrl, {}, { withCredentials: true, headers });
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