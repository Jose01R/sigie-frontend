import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { NewsService } from '../../services/news.service';
import { NewsListItem } from '../../domain/NewsListItem';
import { NewsPage } from '../../domain/NewsPage';

/**
 * Pantalla "Mis noticias" (UC-A01): lista paginada de las noticias del
 * coordinador autenticado con su estado calculado. Solo lectura; la edicion y el
 * ciclo de vida (ocultar, eliminar, restaurar) llegan en la Fase 2.
 */
@Component({
  selector: 'app-news-list',
  imports: [RouterLink],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css',
})
export class NewsListComponent implements OnInit {
  private readonly service = inject(NewsService);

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
        this.error.set(this.messageFrom(err, 'No se pudieron cargar las noticias.'));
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

  private messageFrom(err: HttpErrorResponse, fallback: string): string {
    const backendMessage = err?.error?.message as string | undefined;
    return backendMessage && backendMessage.trim().length > 0 ? backendMessage : fallback;
  }
}
