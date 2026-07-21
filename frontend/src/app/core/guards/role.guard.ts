import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Rol } from '../models/usuario.model';

// Bloquea el acceso a rutas según el rol del usuario autenticado.
// Uso en rutas: canActivate: [authGuard, roleGuard(['admin'])]
export const roleGuard = (rolesPermitidos: Rol[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.tieneRol(...rolesPermitidos)) return true;

    router.navigate(['/dashboard']);
    return false;
  };
};
