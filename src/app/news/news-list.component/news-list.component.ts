import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { NewsService } from '../../services/news.service';
import { UiStateService } from '../../services/ui-state.service';
import { NewsListItem } from '../../domain/NewsListItem';
import { NewsPage } from '../../domain/NewsPage';
import { AdminHeaderComponent } from '../../shared/admin-header/admin-header.component';

/**
 * Pantalla "Mis noticias" (UC-A01): lista paginada de las noticias del
 * coordinador autenticado con su estado calculado. Solo lectura; la edicion y el
 * ciclo de vida (ocultar, eliminar, restaurar) llegan en la Fase 2. Bilingue y
 * con modo oscuro mediante UiStateService.
 */
@Component({
  selector: 'app-news-list',
  imports: [RouterLink, AdminHeaderComponent],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css',
})
export class NewsListComponent implements OnInit {
  private readonly service = inject(NewsService);
  private readonly ui = inject(UiStateService);

  readonly t = computed(() => (this.ui.language() === 'es' ? NEWS_LIST_TEXT.es : NEWS_LIST_TEXT.en));

  readonly items = signal<NewsListItem[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly hasPrev = computed(() => this.page() > 0);
  readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getMyNews(page).subscribe({
      next: (result: NewsPage) => {
        this.items.set(result.content ?? []);
        this.page.set(result.page);
        this.totalPages.set(result.totalPages);
        this.totalElements.set(result.totalElements);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFrom(err, this.t().loadError));
        this.loading.set(false);
      },
    });
  }

  prev(): void {
    if (this.hasPrev()) {
      this.load(this.page() - 1);
    }
  }

  next(): void {
    if (this.hasNext()) {
      this.load(this.page() + 1);
    }
  }

  // Clase CSS del badge segun el estado, para colorearlo.
  stateClass(state: string): string {
    return `badge badge-${state.toLowerCase()}`;
  }

  // Etiqueta traducida del estado (el valor crudo sigue siendo el enum del backend).
  stateLabel(state: string): string {
    return this.t().states[state as keyof typeof NEWS_LIST_TEXT.es.states] ?? state;
  }

  private messageFrom(err: HttpErrorResponse, fallback: string): string {
    const backendMessage = err?.error?.message as string | undefined;
    return backendMessage && backendMessage.trim().length > 0 ? backendMessage : fallback;
  }
}

const NEWS_LIST_TEXT = {
  es: {
    back: '← Volver al menú',
    title: 'Mis noticias',
    intro: 'Noticias registradas por usted. El estado se calcula según la visibilidad y las fechas.',
    create: 'Registrar noticia',
    colTitle: 'Título',
    colCategories: 'Categorías',
    colBranches: 'Recintos',
    colPublication: 'Publicación',
    colExpiration: 'Expiración',
    colState: 'Estado',
    loading: 'Cargando…',
    empty: 'Aún no ha registrado noticias.',
    prev: 'Anterior',
    nextPage: 'Siguiente',
    pageInfo: (page: number, total: number, count: number) =>
      `Página ${page} de ${total} · ${count} noticia(s)`,
    loadError: 'No se pudieron cargar las noticias.',
    states: { VIGENTE: 'Vigente', PROGRAMADA: 'Programada', VENCIDA: 'Vencida', OCULTA: 'Oculta' },
  },
  en: {
    back: '← Back to menu',
    title: 'My news',
    intro: 'News you have registered. The status is computed from visibility and dates.',
    create: 'Create news',
    colTitle: 'Title',
    colCategories: 'Categories',
    colBranches: 'Campuses',
    colPublication: 'Publication',
    colExpiration: 'Expiration',
    colState: 'Status',
    loading: 'Loading…',
    empty: 'You have not registered any news yet.',
    prev: 'Previous',
    nextPage: 'Next',
    pageInfo: (page: number, total: number, count: number) =>
      `Page ${page} of ${total} · ${count} item(s)`,
    loadError: 'News could not be loaded.',
    states: { VIGENTE: 'Active', PROGRAMADA: 'Scheduled', VENCIDA: 'Expired', OCULTA: 'Hidden' },
  },
} as const;
