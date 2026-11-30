import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { environment } from '../../environments/environment';

const UNREACHABLE_MESSAGE =
  'The server could not be reached or is still starting up. Wait a moment and try again.';
const SERVER_ERROR_MESSAGE = 'Unexpected server error. Please try again later.';

/**
 * Network failures (status 0) and gateway errors (502, 503, 504) are what the user sees
 * while a free-tier backend is waking up. Other server errors keep the message the API sent.
 * The friendly text is placed in `error.message`, where the components already look for it.
 */
function friendlyMessage(err: HttpErrorResponse): string | null {
  if (err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504) {
    return UNREACHABLE_MESSAGE;
  }
  if (err.status >= 500 && !err.error?.message) {
    return SERVER_ERROR_MESSAGE;
  }
  return null;
}

export const myhttpInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');
  const isLoginRequest = request.url.includes('/api/login');
  // Only send the token to our own API, never to other origins
  const isApiRequest = request.url.startsWith(environment.SERVER);

  if (token && isApiRequest && !isLoginRequest) {
    request = request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(request).pipe(
    catchError((err: HttpErrorResponse) => {
      // A 401 or 403 from the login request itself is a wrong password, which the
      // login screen reports on its own. Session handling only applies to other requests.
      if (!isLoginRequest && err.status === 401) {
        localStorage.removeItem('token');
        Swal.fire('Unauthorized', 'Please login again', 'warning').then(() =>
          router.navigate(['/login']),
        );
      } else if (!isLoginRequest && err.status === 403) {
        Swal.fire('Forbidden', 'You do not have permission', 'warning');
      }

      const message = friendlyMessage(err);
      if (message) {
        return throwError(
          () =>
            new HttpErrorResponse({
              error: { message },
              headers: err.headers,
              status: err.status,
              statusText: err.statusText,
              url: err.url ?? undefined,
            }),
        );
      }
      return throwError(() => err);
    }),
  );
};
