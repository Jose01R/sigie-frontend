import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { NewsListComponent } from './news-list.component';
import { NewsService } from '../../services/news.service';
import { NewsCategoryService } from '../../services/news-category.service';
import { UniversityBranchService } from '../../services/university-branch.service';
import { NewsListItem } from '../../domain/NewsListItem';
import { NewsPage } from '../../domain/NewsPage';
import { NewsCategory } from '../../domain/NewsCategory';
import { UniversityBranch } from '../../domain/UniversityBranch';

describe('NewsListComponent', () => {
  let component: NewsListComponent;
  let fixture: ComponentFixture<NewsListComponent>;
  let newsServiceMock: {
    getMyNews: ReturnType<typeof vi.fn>;
    toggleVisibility: ReturnType<typeof vi.fn>;
    deleteNews: ReturnType<typeof vi.fn>;
    restoreNews: ReturnType<typeof vi.fn>;
    getNewsById: ReturnType<typeof vi.fn>;
    updateNews: ReturnType<typeof vi.fn>;
  };
  let categoryServiceMock: {
    findAll: ReturnType<typeof vi.fn>;
  };
  let branchServiceMock: {
    findAll: ReturnType<typeof vi.fn>;
  };

  const mockItem: NewsListItem = {
    newsId: 42,
    title: 'Feria Vocacional 2026',
    publicationDate: '2026-10-25',
    expirationDate: '2026-11-25',
    visible: true,
    image: null,
    state: 'VIGENTE',
    categories: ['DOCENCIA'],
    universityBranches: ['Sede Rodrigo Facio'],
  };

  const mockPage: NewsPage = {
    content: [mockItem],
    page: 0,
    pageSize: 10,
    totalElements: 1,
    totalPages: 1,
  };

  beforeEach(async () => {
    newsServiceMock = {
      getMyNews: vi.fn().mockReturnValue(of(mockPage)),
      toggleVisibility: vi.fn().mockReturnValue(of(new HttpResponse({ body: mockItem }))),
      deleteNews: vi.fn().mockReturnValue(of(new HttpResponse({ status: 204 }))),
      restoreNews: vi.fn().mockReturnValue(of(new HttpResponse({ body: mockItem }))),
      getNewsById: vi.fn().mockReturnValue(of(mockItem)),
      updateNews: vi.fn().mockReturnValue(of(new HttpResponse({ body: mockItem }))),
    };
    categoryServiceMock = {
      findAll: vi.fn().mockReturnValue(of(new HttpResponse({ body: [new NewsCategory('DOCENCIA', 1)] }))),
    };
    branchServiceMock = {
      findAll: vi.fn().mockReturnValue(of(new HttpResponse({ body: [new UniversityBranch('Sede Rodrigo Facio', 1)] }))),
    };

    await TestBed.configureTestingModule({
      imports: [NewsListComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: NewsService, useValue: newsServiceMock },
        { provide: NewsCategoryService, useValue: categoryServiceMock },
        { provide: UniversityBranchService, useValue: branchServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load initial news page', () => {
    expect(component).toBeTruthy();
    expect(newsServiceMock.getMyNews).toHaveBeenCalledWith(0, true, expect.any(Object));
    expect(component.items().length).toBe(1);
    expect(component.items()[0].newsId).toBe(42);
  });

  it('applies multicriteria filters (UC-A02)', () => {
    component.filterTitle = 'Feria';
    component.filterCategoryId = 1;
    component.filterBranchId = 1;
    component.filterStartDate = '2026-10-01';
    component.filterEndDate = '2026-10-31';
    component.filterState = 'VIGENTE';

    component.applyFilters();

    expect(newsServiceMock.getMyNews).toHaveBeenCalledWith(
      0,
      true,
      expect.objectContaining({
        title: 'Feria',
        categoryId: 1,
        branchId: 1,
        startDate: '2026-10-01',
        endDate: '2026-10-31',
        state: 'VIGENTE',
      }),
    );
  });

  it('clears filters and reloads (UC-A02)', () => {
    component.filterTitle = 'Feria';
    component.filterState = 'VIGENTE';

    component.clearFilters();

    expect(component.filterTitle).toBe('');
    expect(component.filterState).toBe('TODOS');
    expect(newsServiceMock.getMyNews).toHaveBeenCalled();
  });

  it('opens and closes edit modal (UC-A04)', () => {
    component.openEditModal(mockItem);
    expect(component.isEditModalOpen()).toBe(true);
    expect(component.editingNewsId()).toBe(42);

    component.closeEditModal();
    expect(component.isEditModalOpen()).toBe(false);
    expect(component.editingNewsId()).toBeNull();
  });

  it('updates item in place when news is modified (UC-A04)', () => {
    const updatedItem: NewsListItem = { ...mockItem, title: 'Feria Vocacional UCR 2026' };
    component.onNewsUpdated(updatedItem);

    expect(component.items()[0].title).toBe('Feria Vocacional UCR 2026');
    expect(component.success()).toContain('Feria Vocacional UCR 2026');
  });

  it('restores news and reflects reactive change (UC-A09, S11)', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const restoredItem: NewsListItem = { ...mockItem, visible: false, state: 'OCULTA' };
    newsServiceMock.restoreNews.mockReturnValue(of(new HttpResponse({ body: restoredItem })));

    component.restore(mockItem);

    expect(newsServiceMock.restoreNews).toHaveBeenCalledWith(42);
    expect(component.success()).toContain('ha sido restaurada con estado oculta');
  });
});
