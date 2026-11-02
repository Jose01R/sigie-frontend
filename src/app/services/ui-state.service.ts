import { Injectable, computed, effect, signal } from '@angular/core';

export type AppLanguage = 'es' | 'en';

export interface PublicCatalogTranslations {
  documentTitle: string;
  home: string;
  languageButton: string;
  themeDark: string;
  themeLight: string;
  signIn: string;
  catalogTitle: string;
  catalogSubtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  categoryLabel: string;
  categoryAll: string;
  branchLabel: string;
  branchAll: string;
  startDateLabel: string;
  endDateLabel: string;
  filterButton: string;
  clearButton: string;
  loading: string;
  empty: string;
  error: string;
  publishedOn: string;
  branchesOf: string;
  categoriesOf: string;
  readMore: string;
  backHome: string;
  rights: string;
  previousPage: string;
  nextPage: string;
  pageOf: string;
  totalNews: string;
}

export const PUBLIC_CATALOG_TEXT: Record<AppLanguage, PublicCatalogTranslations> = {
  es: {
    documentTitle: 'Catálogo de noticias | Universidad de Costa Rica',
    home: 'Universidad de Costa Rica, inicio',
    languageButton: 'English (US)',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    signIn: 'Ingresar',
    catalogTitle: 'Catálogo de noticias',
    catalogSubtitle: 'Consulte y explore las noticias vigentes y avisos de la carrera.',
    searchLabel: 'Título',
    searchPlaceholder: 'Buscar por título...',
    categoryLabel: 'Categoría',
    categoryAll: 'Todas las categorías',
    branchLabel: 'Recinto',
    branchAll: 'Todos los recintos',
    startDateLabel: 'Publicada desde',
    endDateLabel: 'Publicada hasta',
    filterButton: 'Filtrar',
    clearButton: 'Limpiar filtros',
    loading: 'Cargando noticias...',
    empty: 'No se encontraron noticias con los criterios seleccionados.',
    error: 'No fue posible cargar las noticias. Intente de nuevo más tarde.',
    publishedOn: 'Publicada el',
    branchesOf: 'Recintos:',
    categoriesOf: 'Categorías:',
    readMore: 'Leer más',
    backHome: 'Volver a la portada',
    rights: 'Derechos Reservados de la Universidad de Costa Rica, 2026',
    previousPage: 'Anterior',
    nextPage: 'Siguiente',
    pageOf: 'Página {0} de {1}',
    totalNews: '{0} noticias en total',
  },
  en: {
    documentTitle: 'News catalog | University of Costa Rica',
    home: 'University of Costa Rica, home',
    languageButton: 'Español',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    signIn: 'Sign in',
    catalogTitle: 'News catalog',
    catalogSubtitle: 'Browse and explore current program news and announcements.',
    searchLabel: 'Title',
    searchPlaceholder: 'Search by title...',
    categoryLabel: 'Category',
    categoryAll: 'All categories',
    branchLabel: 'Campus',
    branchAll: 'All campuses',
    startDateLabel: 'Published from',
    endDateLabel: 'Published until',
    filterButton: 'Filter',
    clearButton: 'Clear filters',
    loading: 'Loading news...',
    empty: 'No news found matching the selected criteria.',
    error: 'The news could not be loaded. Please try again later.',
    publishedOn: 'Published on',
    branchesOf: 'Campuses:',
    categoriesOf: 'Categories:',
    readMore: 'Read more',
    backHome: 'Back to home',
    rights: 'Copyright University of Costa Rica, 2026',
    previousPage: 'Previous',
    nextPage: 'Next',
    pageOf: 'Page {0} of {1}',
    totalNews: '{0} total news items',
  },
};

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
  readonly publicCatalogText = computed(() => PUBLIC_CATALOG_TEXT[this.language()]);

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
