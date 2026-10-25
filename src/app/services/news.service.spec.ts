import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { News } from '../domain/News';
import { NewsListItem } from '../domain/NewsListItem';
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
});