import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import { PublicNewsItem } from '../../domain/PublicNewsItem';
import { UniversityBranch } from '../../domain/UniversityBranch';
import { PublicNewsService } from '../../services/public-news.service';
import { UiStateService } from '../../services/ui-state.service';

/**
 * Portada publica de la carrera (UC-P04). Muestra las ultimas noticias vigentes
 * con su selector de recinto (A2) y un texto institucional de presentacion
 * (placeholder S18, pendiente de definir con el profesor). Conserva el idioma y
 * el modo oscuro compartidos (UiStateService).
 */
@Component({
  selector: 'app-public-home',
  imports: [RouterLink],
  templateUrl: './public-home.component.html',
  styleUrl: './public-home.component.css',
})
export class PublicHomeComponent implements OnInit {
  readonly ui = inject(UiStateService);
  private readonly publicNews = inject(PublicNewsService);
  private readonly pageTitle = inject(Title);

  readonly news = signal<PublicNewsItem[]>([]);
  readonly branches = signal<UniversityBranch[]>([]);
  readonly selectedBranchId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly text = computed(() => (this.ui.language() === 'es' ? PORTAL_TEXT.es : PORTAL_TEXT.en));

  // Sincroniza el titulo de la pestana con la portada y el idioma activo (#2).
  constructor() {
    effect(() => this.pageTitle.setTitle(this.text().documentTitle));
  }

  ngOnInit(): void {
    this.loadBranches();
    this.loadNews();
  }

  loadBranches(): void {
    this.publicNews.getBranches().subscribe({
      next: list => this.branches.set(list ?? []),
      error: () => this.branches.set([]),
    });
  }

  loadNews(): void {
    this.loading.set(true);
    this.error.set(null);
    this.publicNews.getHome(this.selectedBranchId()).subscribe({
      next: list => {
        this.news.set(list ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.news.set([]);
        this.error.set(this.text().error);
        this.loading.set(false);
      },
    });
  }

  onBranchChange(value: string): void {
    const id = value ? Number(value) : null;
    this.selectedBranchId.set(id && id > 0 ? id : null);
    this.loadNews();
  }

  imageSrc(item: PublicNewsItem): string | null {
    return this.publicNews.imageSrc(item.imageUrl);
  }
}

// Textos bilingues de la portada (es/en). El contenido de las noticias y los
// nombres de categorias y recintos no se traducen (S3).
const PORTAL_TEXT = {
  es: {
    documentTitle: 'Noticias de la carrera | Universidad de Costa Rica',
    home: 'Universidad de Costa Rica, inicio',
    languageButton: 'English (US)',
    themeDark: 'Modo oscuro',
    themeLight: 'Modo claro',
    signIn: 'Ingresar',
    heroTitle: 'Noticias de la carrera',
    // Placeholder del texto institucional (S18): el contenido real lo define el profesor.
    heroText: 'Texto institucional de presentación de la carrera (pendiente de definir, S18).',
    branchLabel: 'Recinto',
    branchAll: 'Todos los recintos',
    loading: 'Cargando noticias...',
    empty: 'No hay noticias disponibles por el momento.',
    error: 'No fue posible cargar las noticias. Intente de nuevo más tarde.',
    publishedOn: 'Publicada el',
    branchesOf: 'Recintos:',
    viewAll: 'Ver todas las noticias',
    readMore: 'Leer mas',
    rights: 'Derechos Reservados de la Universidad de Costa Rica, 2026',
  },
  en: {
    documentTitle: 'Program news | University of Costa Rica',
    home: 'University of Costa Rica, home',
    languageButton: 'Español',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    signIn: 'Sign in',
    heroTitle: 'Program news',
    heroText: 'Institutional presentation text for the program (to be defined, S18).',
    branchLabel: 'Campus',
    branchAll: 'All campuses',
    loading: 'Loading news...',
    empty: 'There are no news available at the moment.',
    error: 'The news could not be loaded. Please try again later.',
    publishedOn: 'Published on',
    branchesOf: 'Campuses:',
    viewAll: 'View all news',
    readMore: 'Read more',
    rights: 'Copyright University of Costa Rica, 2026',
  },
} as const;
