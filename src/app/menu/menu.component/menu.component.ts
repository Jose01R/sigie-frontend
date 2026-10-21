import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthStateService } from '../../services/auth-state.service';

/**
 * Home de la vista administrativa (UC-A08 "Ver pagina principal administrativa").
 *
 * Por ahora es el esqueleto: saludo con el nombre de la coordinacion, el menu de
 * modulos y las tarjetas de resumen en cero. Los contadores reales (vigentes,
 * programadas, vencidas, ocultas) y las ultimas noticias se conectan en la Fase 2,
 * cuando exista el registro/listado de noticias.
 */
@Component({
  selector: 'app-menu',
  imports: [RouterLink],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  private readonly authService = inject(AuthService);
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);

  readonly username = this.authState.username;

  // UC-A08: resumen de noticias. Placeholders hasta implementar noticias (Fase 2).
  readonly summary = [
    { key: 'vigentes', label: 'Vigentes', value: 0 },
    { key: 'programadas', label: 'Programadas', value: 0 },
    { key: 'vencidas', label: 'Vencidas', value: 0 },
    { key: 'ocultas', label: 'Ocultas', value: 0 },
  ];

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
