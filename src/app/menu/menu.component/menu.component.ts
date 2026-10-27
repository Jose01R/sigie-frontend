import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthStateService } from '../../services/auth-state.service';
import { NewsService } from '../../services/news.service';
import { UiStateService } from '../../services/ui-state.service';
import { NewsSummary } from '../../domain/NewsSummary';
import { AdminHeaderComponent } from '../../shared/admin-header/admin-header.component';

/**
 * Pagina principal administrativa (UC-A08): saludo a la coordinacion, contadores
 * reales de noticias por estado (resumen del backend) y accesos a los modulos.
 * Bilingue y con modo oscuro a traves de UiStateService.
 */
@Component({
  selector: 'app-menu',
  imports: [RouterLink, AdminHeaderComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly authState = inject(AuthStateService);
  private readonly newsService = inject(NewsService);
  private readonly ui = inject(UiStateService);
  private readonly router = inject(Router);

  readonly username = this.authState.username;
  readonly summary = signal<NewsSummary | null>(null);
  readonly error = signal<string | null>(null);

  readonly t = computed(() => (this.ui.language() === 'es' ? MENU_TEXT.es : MENU_TEXT.en));

  readonly cards = computed(() => {
    const data = this.summary();
    const labels = this.t();
    return [
      { key: 'vigentes', label: labels.vigentes, value: data?.vigentes ?? 0 },
      { key: 'programadas', label: labels.programadas, value: data?.programadas ?? 0 },
      { key: 'vencidas', label: labels.vencidas, value: data?.vencidas ?? 0 },
      { key: 'ocultas', label: labels.ocultas, value: data?.ocultas ?? 0 },
    ];
  });

  readonly recentNews = computed(() => this.summary()?.recentNews ?? []);

  ngOnInit(): void {
    this.newsService.getSummary().subscribe({
      next: summary => this.summary.set(summary),
      error: (err: HttpErrorResponse) => {
        const message = err?.error?.message as string | undefined;
        this.error.set(message && message.trim() ? message : this.t().loadError);
      },
    });
  }

  stateClass(state: string): string {
    return `badge badge-${state.toLowerCase()}`;
  }

  stateLabel(state: string): string {
    return this.t().states[state as keyof typeof MENU_TEXT.es.states] ?? state;
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => this.finishLogout(),
      error: () => this.finishLogout(),
    });
  }

  private finishLogout(): void {
    this.authState.clear();
    this.router.navigate(['']);
  }
}

const MENU_TEXT = {
  es: {
    title: 'Página principal',
    greeting: 'Bienvenido/a',
    summaryTitle: 'Resumen de mis noticias',
    modulesTitle: 'Accesos',
    recentTitle: 'Últimas noticias creadas / modificadas',
    emptyRecent: 'No hay noticias recientes para mostrar.',
    viewAllNews: 'Ver todas mis noticias',
    logout: 'Cerrar sesión',
    total: 'Total',
    vigentes: 'Vigentes',
    programadas: 'Programadas',
    vencidas: 'Vencidas',
    ocultas: 'Ocultas',
    loadError: 'No se pudo cargar el resumen de noticias.',
    categoriesName: 'Categorías de noticias',
    categoriesDesc: 'Registrar, renombrar y eliminar categorías',
    createName: 'Registrar noticia',
    createDesc: 'Crear una noticia institucional',
    myNewsName: 'Mis noticias',
    myNewsDesc: 'Ver y consultar el estado de mis noticias',
    states: { VIGENTE: 'Vigente', PROGRAMADA: 'Programada', VENCIDA: 'Vencida', OCULTA: 'Oculta' },
  },
  en: {
    title: 'Home',
    greeting: 'Welcome',
    summaryTitle: 'My news summary',
    modulesTitle: 'Shortcuts',
    recentTitle: 'Recently created / updated news',
    emptyRecent: 'No recent news to display.',
    viewAllNews: 'View all my news',
    logout: 'Sign out',
    total: 'Total',
    vigentes: 'Active',
    programadas: 'Scheduled',
    vencidas: 'Expired',
    ocultas: 'Hidden',
    loadError: 'The news summary could not be loaded.',
    categoriesName: 'News categories',
    categoriesDesc: 'Create, rename and delete categories',
    createName: 'Create news',
    createDesc: 'Publish a university news item',
    myNewsName: 'My news',
    myNewsDesc: 'View and check the status of my news',
    states: { VIGENTE: 'Active', PROGRAMADA: 'Scheduled', VENCIDA: 'Expired', OCULTA: 'Hidden' },
  },
} as const;
