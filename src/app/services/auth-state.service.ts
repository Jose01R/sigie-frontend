import { Injectable, signal } from '@angular/core';

/**
 * Estado de sesion en el cliente: indica si hay una coordinacion autenticada y
 * su nombre de usuario. Lo usa el guard de rutas y el home admin. Se conserva en
 * sessionStorage para sobrevivir recargas de la pestana.
 *
 * Nota: es un control de UX; la autorizacion real la impone el backend (sesion +
 * CSRF). Un guard validado contra el servidor queda como mejora posterior.
 */
@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private static readonly KEY_AUTH = 'sigie_auth';
  private static readonly KEY_USER = 'sigie_user';

  readonly isAuthenticated = signal<boolean>(this.read(AuthStateService.KEY_AUTH) === 'true');
  readonly username = signal<string>(this.read(AuthStateService.KEY_USER) ?? '');

  setAuthenticated(username: string): void {
    this.username.set(username);
    this.isAuthenticated.set(true);
    this.write(AuthStateService.KEY_AUTH, 'true');
    this.write(AuthStateService.KEY_USER, username);
  }

  clear(): void {
    this.isAuthenticated.set(false);
    this.username.set('');
    this.remove(AuthStateService.KEY_AUTH);
    this.remove(AuthStateService.KEY_USER);
  }

  private read(key: string): string | null {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // Sin almacenamiento disponible: el estado vive solo en memoria.
    }
  }

  private remove(key: string): void {
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Ignorar: no hay almacenamiento disponible.
    }
  }
}
