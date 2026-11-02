import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthComponent } from './auth.component';
import { AuthService } from '../../services/auth.service';

describe('AuthComponent', () => {
  let component: AuthComponent;
  let fixture: ComponentFixture<AuthComponent>;
  let authService: { authenticator: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let pageTitle: { setTitle: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = {
      authenticator: vi.fn().mockReturnValue(of(new HttpResponse({ status: 200 }))),
    };
    router = { navigate: vi.fn().mockResolvedValue(true) };
    pageTitle = { setTitle: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [AuthComponent],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
        { provide: Title, useValue: pageTitle },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends the entered credentials and navigates after a successful response', () => {
    component.username = 'Adrian';
    component.password = 'password';

    component.iniciarSesion();

    expect(authService.authenticator).toHaveBeenCalledWith('Adrian', 'password');
    expect(component.isAuthorized()).toBe(true);
    vi.advanceTimersByTime(1500);
    expect(router.navigate).toHaveBeenCalledWith(['/menu']);
  });

  it('shows an error when authentication fails', () => {
    authService.authenticator.mockReturnValue(of(new HttpResponse({ status: 401 })));

    component.iniciarSesion();

    expect(component.isAuthorized()).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('switches the login language between Spanish and US English', () => {
    expect(component.text().title).toBe('Ingreso al sistema');

    component.toggleLanguage();
    TestBed.flushEffects();

    expect(component.language()).toBe('en');
    expect(component.text().title).toBe('Sign in');
    expect(component.text().languageButton).toBe('Español');
    expect(pageTitle.setTitle).toHaveBeenCalledWith('Sign in | University of Costa Rica');
  });

  it('toggles dark mode without changing authentication state', () => {
    expect(component.darkMode()).toBe(false);

    component.toggleDarkMode();

    expect(component.darkMode()).toBe(true);
    expect(component.isAuthorized()).toBe(null);
  });
});
