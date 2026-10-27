import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NewsCategory } from '../../domain/NewsCategory';
import { NewsFilterParams } from '../../domain/NewsFilterParams';
import { NewsListItem } from '../../domain/NewsListItem';
import { NewsPage } from '../../domain/NewsPage';
import { UniversityBranch } from '../../domain/UniversityBranch';
import { NewsCategoryService } from '../../services/news-category.service';
import { NewsService } from '../../services/news.service';
import { UniversityBranchService } from '../../services/university-branch.service';
import { UiStateService } from '../../services/ui-state.service';
import { AdminHeaderComponent } from '../../shared/admin-header/admin-header.component';
import { NewsEditModalComponent } from '../news-edit-modal/news-edit-modal.component';

/**
 * Pantalla "Mis noticias" (UC-A01): lista paginada de las noticias del
 * coordinador autenticado con su estado calculado. Incluye:
 * - Filtros avanzados y busqueda multicriterio (UC-A02)
 * - Modificacion integral mediante modal reactivo (UC-A04)
 * - Alternar visibilidad (UC-A05)
 * - Eliminacion logica (UC-A06)
 * - Restauracion de noticias eliminadas (UC-A09, regla institucional S11)
 * Soporta bilinguismo (ES/EN) y modo oscuro mediante UiStateService.
 */
@Component({
  selector: 'app-news-list',
  imports: [RouterLink, FormsModule, AdminHeaderComponent, NewsEditModalComponent],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css',
})
export class NewsListComponent implements OnInit {
  private readonly service = inject(NewsService);
  private readonly categoryService = inject(NewsCategoryService);
  private readonly branchService = inject(UniversityBranchService);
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

  // Catalogos para filtros avanzados (UC-A02)
  readonly categories = signal<NewsCategory[]>([]);
  readonly branches = signal<UniversityBranch[]>([]);

  // Filtros multicriterio
  filterTitle = '';
  filterCategoryId: number | null = null;
  filterBranchId: number | null = null;
  filterStartDate = '';
  filterEndDate = '';
  filterState = 'TODOS';

  // Modal de edicion (UC-A04)
  readonly editingNewsId = signal<number | null>(null);
  readonly isEditModalOpen = signal<boolean>(false);

  readonly hasPrev = computed(() => this.page() > 0);
  readonly hasNext = computed(() => this.page() + 1 < this.totalPages());

  ngOnInit(): void {
    this.loadCatalogs();
    this.load(0);
  }

  loadCatalogs(): void {
    this.categoryService.findAll().subscribe({
      next: res => this.categories.set(res.body ?? []),
      error: () => {},
    });

    this.branchService.findAll().subscribe({
      next: res => this.branches.set(res.body ?? []),
      error: () => {},
    });
  }

  load(page: number): void {
    this.loading.set(true);
    this.error.set(null);

    const filters: Partial<NewsFilterParams> = {};
    if (this.filterTitle.trim()) {
      filters.title = this.filterTitle.trim();
    }
    if (this.filterCategoryId !== null && Number(this.filterCategoryId) > 0) {
      filters.categoryId = Number(this.filterCategoryId);
    }
    if (this.filterBranchId !== null && Number(this.filterBranchId) > 0) {
      filters.branchId = Number(this.filterBranchId);
    }
    if (this.filterStartDate) {
      filters.startDate = this.filterStartDate;
    }
    if (this.filterEndDate) {
      filters.endDate = this.filterEndDate;
    }
    if (this.filterState && this.filterState !== 'TODOS') {
      filters.state = this.filterState;
    }

    this.service.getMyNews(page, !this.showTrash(), filters).subscribe({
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

  applyFilters(): void {
    this.success.set(null);
    this.error.set(null);
    this.load(0);
  }

  clearFilters(): void {
    this.filterTitle = '';
    this.filterCategoryId = null;
    this.filterBranchId = null;
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.filterState = 'TODOS';
    this.success.set(null);
    this.error.set(null);
    this.load(0);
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

  // Apertura y guardado de edicion (UC-A04)
  openEditModal(item: NewsListItem): void {
    this.error.set(null);
    this.success.set(null);
    this.editingNewsId.set(item.newsId);
    this.isEditModalOpen.set(true);
  }

  closeEditModal(): void {
    this.isEditModalOpen.set(false);
    this.editingNewsId.set(null);
  }

  onNewsUpdated(updated: NewsListItem): void {
    this.success.set(this.t().editSuccess(updated.title));
    this.items.update(list => list.map(i => (i.newsId === updated.newsId ? updated : i)));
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
    filterTitle: 'Filtros de búsqueda',
    searchTitlePlaceholder: 'Buscar por título…',
    categoryPlaceholder: 'Todas las categorías',
    branchPlaceholder: 'Todos los recintos',
    dateFrom: 'Desde',
    dateTo: 'Hasta',
    stateAll: 'Todos los estados',
    filterBtn: 'Filtrar',
    clearBtn: 'Limpiar',
    colTitle: 'Título',
    colCategories: 'Categorías',
    colBranches: 'Recintos',
    colPublication: 'Publicación',
    colExpiration: 'Expiración',
    colState: 'Estado',
    colActions: 'Acciones',
    actionEdit: 'Editar',
    actionHide: 'Ocultar',
    actionShow: 'Mostrar',
    actionDelete: 'Eliminar',
    actionRestore: 'Restaurar',
    loading: 'Cargando…',
    empty: 'No se encontraron noticias con los criterios especificados.',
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
    editSuccess: (title: string) => `La noticia "${title}" ha sido actualizada con éxito.`,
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
    filterTitle: 'Search filters',
    searchTitlePlaceholder: 'Search by title…',
    categoryPlaceholder: 'All categories',
    branchPlaceholder: 'All campuses',
    dateFrom: 'From',
    dateTo: 'To',
    stateAll: 'All statuses',
    filterBtn: 'Filter',
    clearBtn: 'Clear',
    colTitle: 'Title',
    colCategories: 'Categories',
    colBranches: 'Campuses',
    colPublication: 'Publication',
    colExpiration: 'Expiration',
    colState: 'Status',
    colActions: 'Actions',
    actionEdit: 'Edit',
    actionHide: 'Hide',
    actionShow: 'Show',
    actionDelete: 'Delete',
    actionRestore: 'Restore',
    loading: 'Loading…',
    empty: 'No news found matching the specified criteria.',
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
    editSuccess: (title: string) => `News item "${title}" has been successfully updated.`,
    states: { VIGENTE: 'Active', PROGRAMADA: 'Scheduled', VENCIDA: 'Expired', OCULTA: 'Hidden' },
  },
} as const;