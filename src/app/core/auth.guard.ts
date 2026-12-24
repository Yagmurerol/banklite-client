import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

/** Yalnızca görünüm içindir; asıl yetki kontrolünü her istekte API yapar. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService).isSignedIn().pipe(map((ok) => ok || router.createUrlTree(['/login'])));
};
