import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';

/**
 * Protege las rutas de la vista administrativa: si no hay sesion en el cliente,
 * redirige al ingreso. Requisito de seguridad del enunciado (toda la vista
 * administrativa exige sesion iniciada).
 */
export const authGuard: CanActivateFn = () => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (authState.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['']);
};
