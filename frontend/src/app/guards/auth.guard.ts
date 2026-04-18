import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const token = sessionStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const rolesPermitidos: string[] = route.data['roles'] ?? [];

      if (rolesPermitidos.length === 0 || rolesPermitidos.includes(payload.role)) {
        return true;
      }
    } catch (error) {
      console.error('Erro ao verificar token:', error);
    }

    this.router.navigate(['/dashboard']);
    return false;
  }
}
