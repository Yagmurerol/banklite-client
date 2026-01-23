import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const doc = inject(DOCUMENT);
  const token = doc.defaultView?.localStorage?.getItem('token');

  if (token && req.url.includes('/api/')) {
    return next(
      req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      })
    );
  }

  return next(req);
};
