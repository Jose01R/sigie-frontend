import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { PublicNewsListComponent } from './public-news-list.component';
import { PublicNewsService } from '../../services/public-news.service';
import { PublicPageResponse } from '../../domain/PublicPageResponse';
import { PublicNewsSummary } from '../../domain/PublicNewsSummary';

describe('PublicNewsListComponent', () => {
  let component: PublicNewsListComponent;
  let fixture: ComponentFixture<PublicNewsListComponent>;
  let publicNewsServiceMock: {
    getNews: ReturnType<typeof vi.fn>;
    getBranches: ReturnType<typeof vi.fn>;
    getCategories: ReturnType<typeof vi.fn>;
    imageSrc: ReturnType<typeof vi.fn>;
  };

  const samplePageResponse: PublicPageResponse<PublicNewsSummary> = {
    content: [
      {
        newsId: 101,
        title: 'Feria Vocacional 2026',
        excerpt: 'La Universidad invita a estudiantes de secundaria...',
        imageUrl: '/uploads/imagesNews/feria.png',
        publicationDate: '2026-11-01',
        categories: ['Académica'],
        universityBranches: ['Rodrigo Facio'],
      },
    ],
    page: 0,
    pageSize: 9,
    totalElements: 1,
    totalPages: 1,
  };

  beforeEach(async () => {
    publicNewsServiceMock = {
      getNews: vi.fn().mockReturnValue(of(samplePageResponse)),
      getBranches: vi.fn().mockReturnValue(of([{ universityBranchId: 1, name: 'Rodrigo Facio' }])),
      getCategories: vi.fn().mockReturnValue(of([{ newsCategoryId: 1, name: 'Académica' }])),
      imageSrc: vi.fn().mockImplementation((url: string | null) => (url ? `http://localhost:8080${url}` : null)),
    };

    await TestBed.configureTestingModule({
      imports: [PublicNewsListComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: PublicNewsService, useValue: publicNewsServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicNewsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deberia crear el catalogo publico de noticias', () => {
    expect(component).toBeTruthy();
  });

  it('deberia cargar la lista inicial de noticias, recintos y categorias', () => {
    expect(publicNewsServiceMock.getNews).toHaveBeenCalled();
    expect(publicNewsServiceMock.getBranches).toHaveBeenCalled();
    expect(publicNewsServiceMock.getCategories).toHaveBeenCalled();
    expect(component.news().length).toBe(1);
    expect(component.branches().length).toBe(1);
    expect(component.categories().length).toBe(1);
  });

  it('deberia aplicar filtros de busqueda al enviar el formulario', () => {
    component.filterTitle = 'Feria';
    component.filterCategoryId = 1;
    component.filterBranchId = 1;
    component.filterStartDate = '2026-11-01';
    component.filterEndDate = '2026-11-30';

    component.onFilterSubmit();

    expect(component.currentPage()).toBe(0);
    expect(publicNewsServiceMock.getNews).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Feria',
        categoryId: 1,
        branchId: 1,
        startDate: '2026-11-01',
        endDate: '2026-11-30',
        page: 0,
      })
    );
  });

  it('deberia limpiar los filtros y restablecer la primera pagina', () => {
    component.filterTitle = 'Texto prueba';
    component.filterCategoryId = 2;
    component.filterBranchId = 3;
    component.filterStartDate = '2026-10-01';
    component.filterEndDate = '2026-10-31';

    component.onClearFilters();

    expect(component.filterTitle).toBe('');
    expect(component.filterCategoryId).toBeNull();
    expect(component.filterBranchId).toBeNull();
    expect(component.filterStartDate).toBe('');
    expect(component.filterEndDate).toBe('');
    expect(component.currentPage()).toBe(0);
  });

  it('deberia navegar entre paginas correctamente', () => {
    publicNewsServiceMock.getNews.mockReturnValue(
      of({ ...samplePageResponse, page: 1, totalPages: 3 })
    );
    component.totalPages.set(3);
    component.goToPage(1);

    expect(component.currentPage()).toBe(1);
    expect(publicNewsServiceMock.getNews).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 })
    );
  });

  it('deberia calcular correctamente los numeros de pagina a mostrar', () => {
    component.totalPages.set(5);
    component.currentPage.set(2);
    const pages = component.getPageNumbers();
    expect(pages).toEqual([0, 1, 2, 3, 4]);
  });

  it('deberia manejar el estado de error al fallar la consulta de noticias', () => {
    publicNewsServiceMock.getNews.mockReturnValue(
      throwError(() => new Error('Error al conectar con el servidor'))
    );

    component.loadNews();

    expect(component.news().length).toBe(0);
    expect(component.error()).toBeTruthy();
    expect(component.loading()).toBe(false);
  });
});
