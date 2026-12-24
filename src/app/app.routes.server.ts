import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: 'register', renderMode: RenderMode.Prerender },
  { path: 'forgot-password', renderMode: RenderMode.Prerender },
  // Diğer sayfalar oturum ve localStorage gerektirir; derleme sırasında değil tarayıcıda oluşturulur
  { path: '**', renderMode: RenderMode.Client }
];
