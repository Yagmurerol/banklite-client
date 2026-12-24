import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors, withNoXsrfProtection } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Sayfalar düz alan kullanıyor (signal değil); ekranın yenilenmesi için zone.js gerekir
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // CSRF koruması API'de: SameSite=Strict çerez ve Origin kontrolü
    provideHttpClient(withInterceptors([authInterceptor]), withNoXsrfProtection()),
  ],
};
