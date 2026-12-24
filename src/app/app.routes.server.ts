import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Prerender },
  { path: 'register', renderMode: RenderMode.Prerender },
  // Diğer sayfalar oturum gerektirir; sunucuda değil tarayıcıda oluşturulur
  { path: '**', renderMode: RenderMode.Client },
];
