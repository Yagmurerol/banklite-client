import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

/** Oturum süresi dolduğunda giriş sayfasına döner. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const isAuthCall = req.url.startsWith('/api/Auth/login') || req.url.startsWith('/api/Auth/me');
  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && !isAuthCall) {
        router.navigateByUrl('/login');
      }
      return throwError(() => err);
    }),
  );
};
