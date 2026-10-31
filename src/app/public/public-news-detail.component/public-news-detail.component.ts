import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { PublicNewsDetail } from '../../domain/PublicNewsDetail';
import { PublicNewsService } from '../../services/public-news.service';
import { UiStateService } from '../../services/ui-state.service';

/**
 * Detalle publico de una noticia (UC-P03). Muestra el contenido completo, la
 * imagen, las categorias, los recintos y el autor como nombre y rol (S8). Si la
 * noticia no esta vigente o no existe, el backend responde 404 y se muestra un
 * mensaje generico, sin revelar el motivo (A1). Conserva el idioma y el modo
 * oscuro compartidos (UiStateService).
 */
@Component({
  selector: 'app-public-news-detail',
  imports: [RouterLink],
  templateUrl: './public-news-detail.component.html',
  styleUrl: './public-news-detail.component.css',
})
export class PublicNewsDetailComponent implements OnInit {
  readonly ui = inject(UiStateService);
  private readonly publicNews = inject(PublicNewsService);
  private readonly route = inject(ActivatedRoute);

  readonly news = signal<PublicNewsDetail | null>(null);
  readonly loading = signal(false);
  // Mensaje generico de "no disponible" (A1); null mientras no haya error.
  readonly notAvailable = signal<string | null>(null);

  readonly text = computed(() => (this.ui.language() === 'es' ? DETAIL_TEXT.es : DETAIL_TEXT.en));

  ngOnInit(): void {
    const raw = this.route.snapshot.paramMap.get('newsId');
    const newsId = raw ? Number(raw) : NaN;
    if (!Number.isInteger(newsId) || newsId <= 0) {
      this.notAvailable.set(this.text().notAvailable);
      return;
    }
    this.loadDetail(newsId);
  }

  loadDetail(newsId: number): void {
    this.loading.set(true);
    this.notAvailable.set(null);
    this.publicNews.getDetail(newsId).subscribe({
      next: detail => {
        this.news.set(detail);
        this.loading.set(false);
      },
      // Cualquier error (404 por no vigente/inexistente, u otro) se muestra con el
      // mismo mensaje generico: el publico no distingue el motivo (A1).
      error: (_err: HttpErrorResponse) => {
        this.news.set(null);
        this.notAvailable.set(this.text().notAvailable);
        this.loading.set(false);
      },
    });
  }

  imageSrc(detail: PublicNewsDetail): string | null {
    return this.publicNews.imageSrc(detail.imageUrl);
  }
}

// Textos bilingues del detalle (es/en). El contenido de la noticia, el nombre del
// autor y los nombres de categorias y recintos no se traducen (S3).
const DETAIL_TEXT = {
  es: {
    home: 'Universidad de Costa Rica, inicio',
    languageButton: 'English (US)',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    signIn: 'Ingresar',
    back: 'Volver a la portada',
    loading: 'Cargando noticia...',
    notAvailable: 'La noticia no esta disponible.',
    publishedOn: 'Publicada el',
    branchesOf: 'Recintos:',
    categoriesOf: 'Categorias:',
    writtenBy: 'Redactada por',
    rights: 'Derechos Reservados de la Universidad de Costa Rica, 2026',
  },
  en: {
    home: 'University of Costa Rica, home',
    languageButton: 'Espanol',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    signIn: 'Sign in',
    back: 'Back to home',
    loading: 'Loading news...',
    notAvailable: 'This news item is not available.',
    publishedOn: 'Published on',
    branchesOf: 'Campuses:',
    categoriesOf: 'Categories:',
    writtenBy: 'Written by',
    rights: 'Copyright University of Costa Rica, 2026',
  },
} as const;
