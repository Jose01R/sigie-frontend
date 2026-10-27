import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { NewsEditModalComponent } from './news-edit-modal.component';
import { NewsService } from '../../services/news.service';
import { NewsCategoryService } from '../../services/news-category.service';
import { UniversityBranchService } from '../../services/university-branch.service';
import { NewsListItem } from '../../domain/NewsListItem';
import { NewsCategory } from '../../domain/NewsCategory';
import { UniversityBranch } from '../../domain/UniversityBranch';

describe('NewsEditModalComponent', () => {
  let component: NewsEditModalComponent;
  let fixture: ComponentFixture<NewsEditModalComponent>;
  let newsServiceMock: {
    getNewsById: ReturnType<typeof vi.fn>;
    updateNews: ReturnType<typeof vi.fn>;
  };
  let categoryServiceMock: {
    findAll: ReturnType<typeof vi.fn>;
  };
  let branchServiceMock: {
    findAll: ReturnType<typeof vi.fn>;
  };

  const mockNewsItem: NewsListItem = {
    newsId: 15,
    title: 'Noticia Original',
    content: 'Contenido original detallado',
    publicationDate: '2026-10-20',
    expirationDate: '2026-11-20',
    visible: true,
    image: null,
    state: 'VIGENTE',
    categories: ['DOCENCIA'],
    universityBranches: ['Sede Rodrigo Facio'],
  };

  beforeEach(async () => {
    newsServiceMock = {
      getNewsById: vi.fn().mockReturnValue(of(mockNewsItem)),
      updateNews: vi.fn().mockReturnValue(of(new HttpResponse({ body: mockNewsItem }))),
    };
    categoryServiceMock = {
      findAll: vi.fn().mockReturnValue(of(new HttpResponse({ body: [new NewsCategory('DOCENCIA', 1)] }))),
    };
    branchServiceMock = {
      findAll: vi.fn().mockReturnValue(of(new HttpResponse({ body: [new UniversityBranch('Sede Rodrigo Facio', 1)] }))),
    };

    await TestBed.configureTestingModule({
      imports: [NewsEditModalComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NewsService, useValue: newsServiceMock },
        { provide: NewsCategoryService, useValue: categoryServiceMock },
        { provide: UniversityBranchService, useValue: branchServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsEditModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('validates image size client-side against S4 parameter limit (5 MB)', () => {
    // 6 MB dummy file
    const oversizedBytes = new Uint8Array(6 * 1024 * 1024);
    const oversizedFile = new File([oversizedBytes], 'huge.jpg', { type: 'image/jpeg' });

    const event = {
      target: {
        files: [oversizedFile],
        value: 'huge.jpg',
      },
    } as unknown as Event;

    component.onImageChange(event);

    expect(component.selectedImageFile()).toBeNull();
    expect(component.imageError()).toBeTruthy();
  });

  it('accepts image files within S4 parameter limit (<= 5 MB)', () => {
    const validBytes = new Uint8Array(1024 * 1024); // 1 MB
    const validFile = new File([validBytes], 'photo.jpg', { type: 'image/jpeg' });

    const event = {
      target: {
        files: [validFile],
        value: 'photo.jpg',
      },
    } as unknown as Event;

    component.onImageChange(event);

    expect(component.selectedImageFile()).toEqual(validFile);
    expect(component.imageError()).toBeNull();
  });

  it('preloads news details when opened with newsId', () => {
    component.newsId = 15;
    component.isOpen = true;
    component.ngOnChanges({
      isOpen: {
        currentValue: true,
        previousValue: false,
        firstChange: false,
        isFirstChange: () => false,
      },
    });

    expect(newsServiceMock.getNewsById).toHaveBeenCalledWith(15);
    expect(component.editForm.get('title')?.value).toBe('Noticia Original');
    expect(component.editForm.get('content')?.value).toBe('Contenido original detallado');
    expect(component.selectedCategories().length).toBe(1);
    expect(component.selectedBranches().length).toBe(1);
  });

  it('submits updated news and emits saved event', () => {
    newsServiceMock.updateNews.mockReturnValue(
      of(new HttpResponse({ body: { ...mockNewsItem, title: 'Título Actualizado' } })),
    );

    component.newsId = 15;
    component.isOpen = true;
    component.editForm.patchValue({
      title: 'Título Actualizado',
      content: 'Contenido nuevo',
      publicationDate: '2026-10-25',
      expirationDate: '2026-11-25',
      visible: true,
    });
    component.selectedCategories.set([new NewsCategory('DOCENCIA', 1)]);
    component.selectedBranches.set([new UniversityBranch('Sede Rodrigo Facio', 1)]);

    const savedSpy = vi.spyOn(component.saved, 'emit');
    const closedSpy = vi.spyOn(component.closed, 'emit');

    component.save();

    expect(newsServiceMock.updateNews).toHaveBeenCalled();
    expect(savedSpy).toHaveBeenCalled();
    expect(closedSpy).toHaveBeenCalled();
  });
});
