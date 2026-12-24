import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { TransfersService } from './transfers.service';

describe('Oturum', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('girişten sonra tarayıcı deposuna hiçbir şey yazmaz', () => {
    const auth = TestBed.inject(AuthService);
    auth.login('yagmur', 'sifre').subscribe();
    http.expectOne('/api/Auth/login').flush({ username: 'yagmur', fullName: 'Yağmur', twoFactorEnabled: false });

    expect(auth.user()?.username).toBe('yagmur');
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it('oturum bitince giriş sayfasına döner', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    TestBed.inject(TransfersService).list().subscribe({ error: () => {} });
    http.expectOne('/api/Transfers').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(navigate).toHaveBeenCalledWith('/login');
  });

  it('transfer isteğinde idempotency anahtarı gönderir', () => {
    TestBed.inject(TransfersService)
      .initiate({ fromAccountId: 1, toIban: 'TR0', amount: 5, description: null }, 'anahtar-1')
      .subscribe();
    const req = http.expectOne('/api/Transfers/initiate');
    expect(req.request.headers.get('X-Idempotency-Key')).toBe('anahtar-1');
  });
});
