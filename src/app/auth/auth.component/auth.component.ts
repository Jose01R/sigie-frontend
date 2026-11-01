import { Component, computed, effect, inject, signal } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthStateService } from '../../services/auth-state.service';
import { UiStateService } from '../../services/ui-state.service';
import { Users } from '../../domain/Users';

const loginText = {
  es: {
    documentTitle: 'Ingreso al sistema | Universidad de Costa Rica',
    homeLabel: 'Universidad de Costa Rica, inicio',
    universityName: 'Universidad de Costa Rica',
    title: 'Ingreso al sistema',
    intro: 'Ingrese sus credenciales institucionales para continuar.',
    username: 'Nombre de persona usuaria',
    usernamePlaceholder: 'Ingrese su nombre de persona usuaria',
    password: 'Contraseña',
    passwordPlaceholder: 'Ingrese su contraseña',
    submit: 'Ingresar',
    welcome: '¡Bienvenido!',
    error: 'No fue posible iniciar sesión. Verifique sus datos e inténtelo de nuevo.',
    rights: 'Derechos Reservados de la Universidad de Costa Rica, 2026',
    updated: 'Última actualización: Octubre, 2026',
    contact: 'Centro de Informática de la Universidad de Costa Rica (UCR)',
    email: 'Correo electrónico:',
    phone: 'Teléfono:',
    languageButton: 'English (US)',
    darkModeButton: 'Modo oscuro',
    lightModeButton: 'Modo claro',
  },
  en: {
    documentTitle: 'Sign in | University of Costa Rica',
    homeLabel: 'University of Costa Rica, home',
    universityName: 'University of Costa Rica',
    title: 'Sign in',
    intro: 'Enter your institutional credentials to continue.',
    username: 'Username',
    usernamePlaceholder: 'Enter your username',
    password: 'Password',
    passwordPlaceholder: 'Enter your password',
    submit: 'Sign in',
    welcome: 'Welcome!',
    error: 'Unable to sign in. Check your information and try again.',
    rights: 'Copyright © 2026 University of Costa Rica',
    updated: 'Last updated: October 2026',
    contact: 'Center for Informatics, University of Costa Rica (UCR)',
    email: 'Email:',
    phone: 'Phone:',
    languageButton: 'Español',
    darkModeButton: 'Dark mode',
    lightModeButton: 'Light mode',
  },
} as const;

@Component({
  imports: [FormsModule],
  selector: 'app-auth',
  styleUrl: './auth.component.css',
  templateUrl: './auth.component.html',
})
export class AuthComponent {
  private authService = inject(AuthService);
  private authState = inject(AuthStateService);
  private router = inject(Router);
  private pageTitle = inject(Title);
  private ui = inject(UiStateService);

  username = '';
  password = '';
  isAuthorized = signal<boolean | null>(null);
  // Idioma y modo oscuro compartidos: se conservan al navegar a las demas vistas.
  language = this.ui.language;
  darkMode = this.ui.darkMode;
  text = computed(() => loginText[this.language()]);

  // Mantiene el titulo de la pestana sincronizado al cargar y al cambiar de idioma (#2).
  constructor() {
    effect(() => this.pageTitle.setTitle(this.text().documentTitle));
  }

  toggleLanguage(): void {
    this.ui.toggleLanguage();
  }

  toggleDarkMode(): void {
    this.ui.toggleDarkMode();
  }

  iniciarSesion(): void {
    this.authService.authenticator(this.username, this.password).subscribe({
      next: (result: HttpResponse<Users>) => {
        if (result.status === 200) {
          this.isAuthorized.set(true);
          this.authState.setAuthenticated(this.username.trim());
          setTimeout(() => this.router.navigate(['/menu']), 1500);
        } else {
          this.isAuthorized.set(false);
        }
      },
      error: () => {
        this.isAuthorized.set(false);
      }
    });
  }
}
