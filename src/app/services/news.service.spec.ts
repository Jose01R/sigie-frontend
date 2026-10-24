import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { News } from '../domain/News';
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
});
