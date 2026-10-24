import { Injectable, effect, signal } from '@angular/core';

export type AppLanguage = 'es' | 'en';

/**
 * Estado de interfaz compartido por toda la app: idioma (es/en) y modo oscuro.
 * Se conserva entre vistas y entre sesiones (localStorage) y aplica el tema a
 * nivel de documento (atributo data-theme) para que todas las pantallas
 * respondan de forma consistente a la identidad visual de la UCR.
 */
@Injectable({ providedIn: 'root' })
export class UiStateService {
  private static readonly LANG_KEY = 'sigie.language';
  private static readonly THEME_KEY = 'sigie.darkMode';

  readonly language = signal<AppLanguage>(this.readLanguage());
  readonly darkMode = signal<boolean>(this.readDarkMode());

  constructor() {
    // Aplica y persiste el tema/idioma cada vez que cambian.
    effect(() => {
      const dark = this.darkMode();
      this.applyTheme(dark);
      this.write(UiStateService.THEME_KEY, dark ? '1' : '0');
    });
    effect(() => {
      const language = this.language();
      this.applyLanguage(language);
      this.write(UiStateService.LANG_KEY, language);
    });
  }

  toggleLanguage(): void {
    this.language.update(language => (language === 'es' ? 'en' : 'es'));
  }

  toggleDarkMode(): void {
    this.darkMode.update(dark => !dark);
  }

  private applyTheme(dark: boolean): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }
  }

  private applyLanguage(language: AppLanguage): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('lang', language === 'en' ? 'en-US' : 'es');
    }
  }

  private readLanguage(): AppLanguage {
    return this.read(UiStateService.LANG_KEY) === 'en' ? 'en' : 'es';
  }

  private readDarkMode(): boolean {
    return this.read(UiStateService.THEME_KEY) === '1';
  }

  private read(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // En modo privado o con almacenamiento bloqueado simplemente no se persiste.
    }
  }
}
