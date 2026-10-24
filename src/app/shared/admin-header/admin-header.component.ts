import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiStateService } from '../../services/ui-state.service';

/**
 * Cabecera administrativa compartida con la identidad visual de la UCR: la firma
 * institucional (enlace al inicio) y los controles de idioma y modo oscuro, que
 * se conservan entre vistas gracias a UiStateService.
 */
@Component({
  selector: 'app-admin-header',
  imports: [RouterLink],
  template: `
    <header class="admin-topbar">
      <div class="admin-topbar__content">
        <a class="admin-topbar__brand" routerLink="/menu" [attr.aria-label]="text().home">
          <img
            [src]="ui.darkMode()
              ? 'assets/firma-horizontal-una-linea-negro.png'
              : 'assets/firma-horizontal-una-linea-negro.jpg'"
            alt="Universidad de Costa Rica"
          />
        </a>
        <div class="admin-topbar__actions">
          <button
            type="button"
            class="admin-topbar__button"
            (click)="ui.toggleLanguage()"
            [attr.aria-label]="text().languageButton"
          >
            {{ text().languageButton }}
          </button>
          <button
            type="button"
            class="admin-topbar__button"
            (click)="ui.toggleDarkMode()"
            [attr.aria-pressed]="ui.darkMode()"
            [attr.aria-label]="text().themeButton"
          >
            <span aria-hidden="true">{{ ui.darkMode() ? '☀' : '☾' }}</span>
            {{ text().themeButton }}
          </button>
        </div>
      </div>
    </header>
  `,
})
export class AdminHeaderComponent {
  readonly ui = inject(UiStateService);

  readonly text = computed(() => {
    const es = this.ui.language() === 'es';
    return {
      home: es ? 'Universidad de Costa Rica, inicio' : 'University of Costa Rica, home',
      languageButton: es ? 'English (US)' : 'Español',
      themeButton: this.ui.darkMode()
        ? (es ? 'Modo claro' : 'Light mode')
        : (es ? 'Modo oscuro' : 'Dark mode'),
    };
  });
}
