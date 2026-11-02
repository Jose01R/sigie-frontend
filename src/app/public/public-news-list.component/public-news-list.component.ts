import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { NewsCategory } from '../../domain/NewsCategory';
import { NewsSearchFilter } from '../../domain/NewsSearchFilter';
import { PublicNewsSummary } from '../../domain/PublicNewsSummary';
import { UniversityBranch } from '../../domain/UniversityBranch';
import { PublicNewsService } from '../../services/public-news.service';
import { UiStateService } from '../../services/ui-state.service';

/**
 * Catalogo publico de noticias (UC-P01, UC-P02).
 * Presenta el listado paginado en cuadricula de tarjetas, barra de filtros multicriterio
 * (titulo, categoria, recinto y fechas) y controles de paginacion reactivos.
 */
@Component({
  selector: 'app-public-news-list',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './public-news-list.component.html',
  styleUrl: './public-news-list.component.css',
})
export class PublicNewsListComponent implements OnInit {
  readonly ui = inject(UiStateService);
  private readonly publicNews = inject(PublicNewsService);
  private readonly pageTitle = inject(Title);
  private readonly route = inject(ActivatedRoute);

  readonly news = signal<PublicNewsSummary[]>([]);
  readonly branches = signal<UniversityBranch[]>([]);
  readonly categories = signal<NewsCategory[]>([]);

  // Filtros de busqueda multicriterio (UC-P02)
  filterTitle = '';
  filterCategoryId: number | null = null;
  filterBranchId: number | null = null;
  filterStartDate = '';
  filterEndDate = '';

  // Metadatos de paginacion (UC-P01)
  readonly currentPage = signal<number>(0);
  readonly pageSize = signal<number>(9);
  readonly totalPages = signal<number>(0);
  readonly totalElements = signal<number>(0);

  // Estados de carga y error
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly text = computed(() => this.ui.publicCatalogText());
  readonly hasPrev = computed(() => this.currentPage() > 0);
  readonly hasNext = computed(() => this.currentPage() + 1 < this.totalPages());

  constructor() {
    effect(() => this.pageTitle.setTitle(this.text().documentTitle));
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const branchParam = params.get('branchId');
      if (branchParam) {
        const id = Number(branchParam);
        if (id > 0) {
          this.filterBranchId = id;
        }
      }
      const categoryParam = params.get('categoryId');
      if (categoryParam) {
        const id = Number(categoryParam);
        if (id > 0) {
          this.filterCategoryId = id;
        }
      }
      const titleParam = params.get('title');
      if (titleParam) {
        this.filterTitle = titleParam;
      }
      const pageParam = params.get('page');
      if (pageParam) {
        const p = Number(pageParam);
        if (p >= 0) {
          this.currentPage.set(p);
        }
      }
      this.loadNews();
    });

    this.loadBranches();
    this.loadCategories();
  }

  loadBranches(): void {
    this.publicNews.getBranches().subscribe({
      next: list => this.branches.set(list ?? []),
      error: () => this.branches.set([]),
    });
  }

  loadCategories(): void {
    this.publicNews.getCategories().subscribe({
      next: list => this.categories.set(list ?? []),
      error: () => this.categories.set([]),
    });
  }

  loadNews(targetPage?: number): void {
    const pageToLoad = targetPage !== undefined ? Math.max(targetPage, 0) : this.currentPage();
    this.loading.set(true);
    this.error.set(null);

    const filter: NewsSearchFilter = {
      title: this.filterTitle.trim() || undefined,
      categoryId: this.filterCategoryId && this.filterCategoryId > 0 ? this.filterCategoryId : undefined,
      branchId: this.filterBranchId && this.filterBranchId > 0 ? this.filterBranchId : undefined,
      startDate: this.filterStartDate || undefined,
      endDate: this.filterEndDate || undefined,
      page: pageToLoad,
      size: this.pageSize(),
    };

    this.publicNews.getNews(filter).subscribe({
      next: res => {
        this.news.set(res?.content ?? []);
        this.currentPage.set(res?.page ?? 0);
        this.totalPages.set(res?.totalPages ?? 0);
        this.totalElements.set(res?.totalElements ?? 0);
        this.loading.set(false);
      },
      error: () => {
        this.news.set([]);
        this.totalPages.set(0);
        this.totalElements.set(0);
        this.error.set(this.text().error);
        this.loading.set(false);
      },
    });
  }

  onFilterSubmit(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    this.currentPage.set(0);
    this.loadNews(0);
  }

  onClearFilters(): void {
    this.filterTitle = '';
    this.filterCategoryId = null;
    this.filterBranchId = null;
    this.filterStartDate = '';
    this.filterEndDate = '';
    this.currentPage.set(0);
    this.loadNews(0);
  }

  goToPage(page: number): void {
    if (page < 0 || (this.totalPages() > 0 && page >= this.totalPages())) {
      return;
    }
    this.currentPage.set(page);
    this.loadNews(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    if (total <= 1) {
      return [0];
    }
    const maxButtons = 5;
    let start = Math.max(0, current - Math.floor(maxButtons / 2));
    let end = start + maxButtons;
    if (end > total) {
      end = total;
      start = Math.max(0, end - maxButtons);
    }
    const pages: number[] = [];
    for (let i = start; i < end; i++) {
      pages.push(i);
    }
    return pages;
  }

  formatPageInfo(): string {
    const total = this.totalPages();
    const current = total > 0 ? this.currentPage() + 1 : 0;
    return this.text().pageOf.replace('{0}', String(current)).replace('{1}', String(total));
  }

  formatTotalInfo(): string {
    return this.text().totalNews.replace('{0}', String(this.totalElements()));
  }

  imageSrc(item: PublicNewsSummary): string | null {
    return this.publicNews.imageSrc(item.imageUrl);
  }
}
