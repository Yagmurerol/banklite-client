import { HttpErrorResponse } from '@angular/common/http';

/** API hatasını kullanıcıya gösterilecek tek satıra çevirir. */
export function errorText(err: unknown, fallback: string): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;
  if (err.status === 0) return 'Sunucuya ulaşılamadı.';

  const body = err.error;
  if (Array.isArray(body?.details) && body.details.length) return body.details.join(' ');
  if (typeof body?.error === 'string') return body.error;
  if (body?.errors) return 'Bilgileri kontrol edin.';
  return fallback;
}

export function errorCode(err: unknown): string | null {
  return err instanceof HttpErrorResponse ? (err.error?.code ?? null) : null;
}
