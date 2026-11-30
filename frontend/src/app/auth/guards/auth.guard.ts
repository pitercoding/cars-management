import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import Swal from 'sweetalert2';
import { LoginService } from '../services/login.service';

export const authGuard: CanActivateFn = () => {
  const loginService = inject(LoginService);
  const router = inject(Router);

  if (loginService.isLoggedIn()) {
    return true;
  }

  // A stored token that is no longer valid means the session expired.
  // With no token at all the user just has not logged in yet, so no alert.
  const sessionExpired = !!loginService.getToken();
  loginService.removeToken();

  if (sessionExpired) {
    Swal.fire('Session expired', 'Please login again', 'warning').then(() =>
      router.navigate(['/login']),
    );
  } else {
    router.navigate(['/login']);
  }
  return false;
};
