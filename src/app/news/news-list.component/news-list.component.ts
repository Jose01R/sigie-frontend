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
 * coordinador autenticado con su estado calculado. Incluye acciones de ciclo
 * de vida: alternar visibilidad (UC-A05), eliminacion logica (UC-A06) y
 * restauracion de noticias eliminadas (UC-A09, regla S11). Bilingue y con
 * modo oscuro mediante UiStateService.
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

  readonly showTrash = signal<boolean>(false);
  readonly items = signal<NewsListItem[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  readonly hasPrev = computed(() => this.page() > 0);
  readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

  ngOnInit(): void {
    this.load(0);
  }

  load(page: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getMyNews(page, !this.showTrash()).subscribe({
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

  toggleTrash(): void {
    this.showTrash.update(val => !val);
    this.success.set(null);
    this.error.set(null);
    this.load(0);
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

  // Alterna visibilidad entre mostrar y ocultar (UC-A05).
  toggleVisibility(item: NewsListItem): void {
    this.error.set(null);
    this.success.set(null);
    this.service.toggleVisibility(item.newsId).subscribe({
      next: response => {
        const updated = response.body;
        if (updated) {
          this.items.update(list => list.map(i => (i.newsId === item.newsId ? updated : i)));
        } else {
          this.load(this.page());
        }
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFrom(err, this.t().visibilityError));
      },
    });
  }

  // Borrado logico con confirmacion previa (UC-A06).
  remove(item: NewsListItem): void {
    const confirmed = confirm(this.t().confirmDelete(item.title));
    if (!confirmed) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.service.deleteNews(item.newsId).subscribe({
      next: () => {
        this.success.set(this.t().deleteSuccess(item.title));
        if (this.items().length === 1 && this.page() > 0) {
          this.load(this.page() - 1);
        } else {
          this.load(this.page());
        }
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFrom(err, this.t().deleteError));
      },
    });
  }

  // Restauracion de una noticia eliminada (UC-A09, regla S11: vuelve forzosamente oculta).
  restore(item: NewsListItem): void {
    const confirmed = confirm(this.t().confirmRestore(item.title));
    if (!confirmed) {
      return;
    }
    this.error.set(null);
    this.success.set(null);
    this.service.restoreNews(item.newsId).subscribe({
      next: () => {
        this.success.set(this.t().restoreSuccess(item.title));
        if (this.items().length === 1 && this.page() > 0) {
          this.load(this.page() - 1);
        } else {
          this.load(this.page());
        }
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.messageFrom(err, this.t().restoreError));
      },
    });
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
    trashTitle: 'Papelera de noticias',
    intro: 'Noticias registradas por usted. El estado se calcula según la visibilidad y las fechas.',
    trashIntro: 'Noticias eliminadas. Puede restaurarlas; por regla institucional volverán con estado oculta.',
    create: 'Registrar noticia',
    viewActive: 'Ver noticias activas',
    viewTrash: 'Ver papelera',
    colTitle: 'Título',
    colCategories: 'Categorías',
    colBranches: 'Recintos',
    colPublication: 'Publicación',
    colExpiration: 'Expiración',
    colState: 'Estado',
    colActions: 'Acciones',
    actionHide: 'Ocultar',
    actionShow: 'Mostrar',
    actionDelete: 'Eliminar',
    actionRestore: 'Restaurar',
    loading: 'Cargando…',
    empty: 'Aún no ha registrado noticias.',
    emptyTrash: 'No hay noticias en la papelera.',
    prev: 'Anterior',
    nextPage: 'Siguiente',
    pageInfo: (page: number, total: number, count: number) =>
      `Página ${page} de ${total} — ${count} noticia(s)`,
    loadError: 'No se pudieron cargar las noticias.',
    visibilityError: 'No se pudo cambiar la visibilidad de la noticia.',
    deleteError: 'No se pudo eliminar la noticia.',
    restoreError: 'No se pudo restaurar la noticia.',
    confirmDelete: (title: string) => `¿Está seguro de eliminar la noticia "${title}"?`,
    confirmRestore: (title: string) => `¿Desea restaurar la noticia "${title}"? Volverá con estado oculta.`,
    deleteSuccess: (title: string) => `La noticia "${title}" ha sido eliminada.`,
    restoreSuccess: (title: string) => `La noticia "${title}" ha sido restaurada con estado oculta.`,
    states: { VIGENTE: 'Vigente', PROGRAMADA: 'Programada', VENCIDA: 'Vencida', OCULTA: 'Oculta' },
  },
  en: {
    back: '← Back to menu',
    title: 'My news',
    trashTitle: 'News trash',
    intro: 'News you have registered. The status is computed from visibility and dates.',
    trashIntro: 'Deleted news. You can restore them; per institutional policy they will return as hidden.',
    create: 'Create news',
    viewActive: 'View active news',
    viewTrash: 'View trash',
    colTitle: 'Title',
    colCategories: 'Categories',
    colBranches: 'Campuses',
    colPublication: 'Publication',
    colExpiration: 'Expiration',
    colState: 'Status',
    colActions: 'Actions',
    actionHide: 'Hide',
    actionShow: 'Show',
    actionDelete: 'Delete',
    actionRestore: 'Restore',
    loading: 'Loading…',
    empty: 'You have not registered any news yet.',
    emptyTrash: 'There are no news in the trash.',
    prev: 'Previous',
    nextPage: 'Next',
    pageInfo: (page: number, total: number, count: number) =>
      `Page ${page} of ${total} — ${count} item(s)`,
    loadError: 'News could not be loaded.',
    visibilityError: 'Could not change news visibility.',
    deleteError: 'Could not delete the news item.',
    restoreError: 'Could not restore the news item.',
    confirmDelete: (title: string) => `Are you sure you want to delete the news item "${title}"?`,
    confirmRestore: (title: string) => `Do you want to restore the news item "${title}"? It will return as hidden.`,
    deleteSuccess: (title: string) => `News item "${title}" has been deleted.`,
    restoreSuccess: (title: string) => `News item "${title}" has been restored as hidden.`,
    states: { VIGENTE: 'Active', PROGRAMADA: 'Scheduled', VENCIDA: 'Expired', OCULTA: 'Hidden' },
  },
} as const;