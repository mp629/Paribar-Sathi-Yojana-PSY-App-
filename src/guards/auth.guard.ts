import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  // Wait for the auth state to be loaded from Firebase
  await authService.isAuthReady();

  const expectedRole = route.data['role'];
  const currentUser = authService.currentUser();

  if (currentUser && currentUser.role === expectedRole) {
    return true;
  }
  
  // Redirect to login page
  return router.createUrlTree(['/login']);
};
