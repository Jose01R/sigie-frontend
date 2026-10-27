import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { News } from '../domain/News';
import { NewsListItem } from '../domain/NewsListItem';
import { NewsPage } from '../domain/NewsPage';
import { NewsSummary } from '../domain/NewsSummary';
import { NewsService } from './news.service';

describe('NewsService', () => {
  let service: NewsService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    document.cookie = 'XSRF-TOKEN=test-token; path=/';
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NewsService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/';
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sends news with the CSRF token', () => {
    const news = new News('Título', 'Contenido', '2026-10-23', true, '2026-10-30', [], []);

    service.createNews(news).subscribe();

    const request = httpTestingController.expectOne('http://localhost:8084/news/create');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    expect(request.request.body).toEqual(news);
    request.flush(42);
  });

  it('sends an image as multipart form data and reads the filename as text', () => {
    const image = new File(['image-content'], 'news.png', { type: 'image/png' });

    service.addImage(image, 42).subscribe();

    const request = httpTestingController.expectOne('http://localhost:8084/news/assignImage');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    expect(request.request.responseType).toBe('text');
    expect(request.request.body).toBeInstanceOf(FormData);
    expect(request.request.body.get('image')).toEqual(image);
    expect(request.request.body.get('idNews')).toBe('42');
    expect(request.request.headers.has('Content-Type')).toBe(false);
    request.flush('news.png');
  });

  it('toggles news visibility with the CSRF token', () => {
    const mockItem: NewsListItem = {
      newsId: 7,
      title: 'Noticia',
      publicationDate: '2026-10-23',
      expirationDate: null,
      visible: false,
      image: null,
      state: 'OCULTA',
      categories: ['GENERAL'],
      universityBranches: ['Sede Rodrigo Facio'],
    };

    service.toggleVisibility(7, false).subscribe(res => {
      expect(res.body).toEqual(mockItem);
    });

    const request = httpTestingController.expectOne('http://localhost:8084/news/7/visibility?visible=false');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    request.flush(mockItem);
  });

  it('deletes news logically with the CSRF token', () => {
    service.deleteNews(7).subscribe(res => {
      expect(res.status).toBe(204);
    });

    const request = httpTestingController.expectOne('http://localhost:8084/news/7');
    expect(request.request.method).toBe('DELETE');
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('restores news with the CSRF token returning it as hidden (S11)', () => {
    const mockRestored: NewsListItem = {
      newsId: 7,
      title: 'Noticia',
      publicationDate: '2026-10-23',
      expirationDate: null,
      visible: false,
      image: null,
      state: 'OCULTA',
      categories: ['GENERAL'],
      universityBranches: ['Sede Rodrigo Facio'],
    };

    service.restoreNews(7).subscribe(res => {
      expect(res.body).toEqual(mockRestored);
      expect(res.body?.visible).toBe(false);
      expect(res.body?.state).toBe('OCULTA');
    });

    const request = httpTestingController.expectOne('http://localhost:8084/news/7/restore');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    request.flush(mockRestored);
  });

  it('fetches news by ID for edit preloading (UC-A04)', () => {
    const mockItem: NewsListItem = {
      newsId: 10,
      title: 'Noticia para editar',
      publicationDate: '2026-10-20',
      expirationDate: '2026-10-31',
      visible: true,
      image: 'banner.jpg',
      state: 'VIGENTE',
      categories: ['DOCENCIA'],
      universityBranches: ['Sede Rodrigo Facio'],
      content: 'Contenido completo para edicion',
    };

    service.getNewsById(10).subscribe(item => {
      expect(item).toEqual(mockItem);
      expect(item.content).toBe('Contenido completo para edicion');
    });

    const req = httpTestingController.expectOne('http://localhost:8084/news/10');
    expect(req.request.method).toBe('GET');
    req.flush(mockItem);
  });

  it('updates news with JSON payload and CSRF token (UC-A04)', () => {
    const news = new News('Nuevo Título', 'Nuevo contenido', '2026-10-25', true, '2026-11-05', [], []);
    const mockUpdated: NewsListItem = {
      newsId: 10,
      title: 'Nuevo Título',
      publicationDate: '2026-10-25',
      expirationDate: '2026-11-05',
      visible: true,
      image: null,
      state: 'VIGENTE',
      categories: [],
      universityBranches: [],
    };

    service.updateNews(10, news).subscribe(res => {
      expect(res.body).toEqual(mockUpdated);
    });

    const req = httpTestingController.expectOne('http://localhost:8084/news/10');
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    expect(req.request.body).toEqual(news);
    req.flush(mockUpdated);
  });

  it('updates news with multipart form data when image is provided (UC-A04)', () => {
    const news = new News('Título con imagen', 'Contenido', '2026-10-25', true, '2026-11-05', [], []);
    const imageFile = new File(['dummy-bytes'], 'test.png', { type: 'image/png' });
    const mockUpdated: NewsListItem = {
      newsId: 10,
      title: 'Título con imagen',
      publicationDate: '2026-10-25',
      expirationDate: '2026-11-05',
      visible: true,
      image: 'test.png',
      state: 'VIGENTE',
      categories: [],
      universityBranches: [],
    };

    service.updateNews(10, news, imageFile).subscribe(res => {
      expect(res.body).toEqual(mockUpdated);
    });

    const req = httpTestingController.expectOne('http://localhost:8084/news/10');
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('X-XSRF-TOKEN')).toBe('test-token');
    expect(req.request.body).toBeInstanceOf(FormData);
    expect(req.request.body.get('image')).toEqual(imageFile);
    req.flush(mockUpdated);
  });

  it('retrieves admin dashboard summary with counts and recent news (UC-A08)', () => {
    const mockSummary: NewsSummary = {
      total: 10,
      vigentes: 4,
      programadas: 2,
      vencidas: 3,
      ocultas: 1,
      recentNews: [
        {
          newsId: 1,
          title: 'Noticia Reciente',
          publicationDate: '2026-10-25',
          expirationDate: null,
          visible: true,
          image: null,
          state: 'VIGENTE',
          categories: ['DOCENCIA'],
          universityBranches: ['Sede Rodrigo Facio'],
        },
      ],
    };

    service.getSummary().subscribe(summary => {
      expect(summary.total).toBe(10);
      expect(summary.vigentes).toBe(4);
      expect(summary.programadas).toBe(2);
      expect(summary.recentNews?.length).toBe(1);
    });

    const req = httpTestingController.expectOne('http://localhost:8084/news/admin/dashboard/summary');
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);
  });

  it('queries news list with multicriteria filters (UC-A02)', () => {
    const mockPage: NewsPage = {
      content: [],
      page: 0,
      pageSize: 10,
      totalElements: 0,
      totalPages: 0,
    };

    service
      .getMyNews(0, true, {
        title: 'Investigación',
        categoryId: 2,
        branchId: 1,
        startDate: '2026-10-01',
        endDate: '2026-10-31',
        state: 'VIGENTE',
      })
      .subscribe(page => {
        expect(page).toEqual(mockPage);
      });

    const req = httpTestingController.expectOne(request => {
      return (
        request.url === 'http://localhost:8084/news' &&
        request.params.get('page') === '0' &&
        request.params.get('active') === 'true' &&
        request.params.get('title') === 'Investigación' &&
        request.params.get('categoryId') === '2' &&
        request.params.get('branchId') === '1' &&
        request.params.get('startDate') === '2026-10-01' &&
        request.params.get('endDate') === '2026-10-31' &&
        request.params.get('state') === 'VIGENTE'
      );
    });
    expect(req.request.method).toBe('GET');
    req.flush(mockPage);
  });
});