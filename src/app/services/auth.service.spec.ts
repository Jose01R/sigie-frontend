import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
    document.cookie = 'XSRF-TOKEN=csrf-test';
  });

  afterEach(() => {
    httpTesting.verify();
    document.cookie = 'XSRF-TOKEN=; Max-Age=0';
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests CSRF before posting credentials with the token and credentials', () => {
    let responseStatus = 0;
    service.authenticator('Adrian', 'password').subscribe(response => {
      responseStatus = response.status;
    });

    const csrfRequest = httpTesting.expectOne('http://localhost:8084/login/csrf');
    expect(csrfRequest.request.method).toBe('GET');
    expect(csrfRequest.request.withCredentials).toBe(true);
    csrfRequest.flush(null);

    const loginRequest = httpTesting.expectOne('http://localhost:8084/login');
    expect(loginRequest.request.method).toBe('POST');
    expect(loginRequest.request.body).toEqual({ username: 'Adrian', password: 'password' });
    expect(loginRequest.request.headers.get('X-XSRF-TOKEN')).toBe('csrf-test');
    expect(loginRequest.request.withCredentials).toBe(true);
    loginRequest.flush({ username: 'Adrian' });

    expect(responseStatus).toBe(200);
  });

  it('does not send credentials when the CSRF cookie is missing', () => {
    document.cookie = 'XSRF-TOKEN=; Max-Age=0';

    let errorMessage = '';
    service.authenticator('Adrian', 'password').subscribe({
      error: error => errorMessage = error.message,
    });

    httpTesting.expectOne('http://localhost:8084/login/csrf').flush(null);

    expect(errorMessage).toBe('No se recibió el token CSRF');
    httpTesting.expectNone('http://localhost:8084/login');
  });
});
