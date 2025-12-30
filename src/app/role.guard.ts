
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const getRoleFromToken = (token: string): string | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role;
  } catch (e) {
    return null;
  }
};

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');
  const expectedRole = route.data['role'];

  if (!token) {
    return router.parseUrl('/login');
  }

  const role = getRoleFromToken(token);

  if (role === expectedRole) {
    return true;
  }

  return router.parseUrl('/unauthorized');
};
