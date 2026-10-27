import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { MenuComponent } from './menu.component';
import { NewsService } from '../../services/news.service';
import { AuthService } from '../../services/auth.service';
import { NewsSummary } from '../../domain/NewsSummary';

describe('MenuComponent', () => {
  let component: MenuComponent;
  let fixture: ComponentFixture<MenuComponent>;
  let newsServiceMock: { getSummary: ReturnType<typeof vi.fn> };
  let authServiceMock: { logout: ReturnType<typeof vi.fn> };

  const mockSummary: NewsSummary = {
    total: 15,
    vigentes: 5,
    programadas: 3,
    vencidas: 4,
    ocultas: 3,
    recentNews: [
      {
        newsId: 101,
        title: 'Noticia Reciente 1',
        publicationDate: '2026-10-25',
        expirationDate: '2026-11-25',
        visible: true,
        image: null,
        state: 'VIGENTE',
        categories: ['DOCENCIA'],
        universityBranches: ['Sede Rodrigo Facio'],
      },
    ],
  };

  beforeEach(async () => {
    newsServiceMock = {
      getSummary: vi.fn().mockReturnValue(of(mockSummary)),
    };
    authServiceMock = {
      logout: vi.fn().mockReturnValue(of({} as any)),
    };

    await TestBed.configureTestingModule({
      imports: [MenuComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: NewsService, useValue: newsServiceMock },
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load dashboard summary (UC-A08)', () => {
    expect(component).toBeTruthy();
    expect(newsServiceMock.getSummary).toHaveBeenCalled();
    expect(component.summary()).toEqual(mockSummary);
  });

  it('computes status counter cards correctly (UC-A08)', () => {
    const cards = component.cards();
    expect(cards.find(c => c.key === 'vigentes')?.value).toBe(5);
    expect(cards.find(c => c.key === 'programadas')?.value).toBe(3);
    expect(cards.find(c => c.key === 'vencidas')?.value).toBe(4);
    expect(cards.find(c => c.key === 'ocultas')?.value).toBe(3);
  });

  it('exposes recent news from dashboard summary (UC-A08)', () => {
    const recent = component.recentNews();
    expect(recent.length).toBe(1);
    expect(recent[0].title).toBe('Noticia Reciente 1');
  });

  it('generates appropriate state classes and labels', () => {
    expect(component.stateClass('VIGENTE')).toBe('badge badge-vigente');
    expect(component.stateLabel('VIGENTE')).toBe('Vigente');
  });
});
