# BankLite Arayüzü

[BankLite API](https://github.com/Yagmurerol/BankLite.Api) için Angular 21 ile yazılmış internet bankacılığı arayüzü.

> Eğitim projesidir. Gerçek para veya gerçek müşteri bilgisiyle kullanmayın.

## Sayfalar

| Sayfa | İçerik |
|---|---|
| Giriş, Kayıt | Kullanıcı adı ve şifre; 2FA açıksa 6 haneli kod |
| Hesaplarım | Bakiye, IBAN, hesap açma ve kapatma, transfer geçmişi |
| Transfer | Bilgileri gir, kontrol et, onayla; yüksek tutarda kod istenir |
| Dekont, Bildirimler | Transfer dekontu ve güvenlik bildirimleri |
| Ayarlar | Ad soyad, şifre, QR koduyla iki adımlı doğrulama |

## Çalıştırma

Gerekenler: Node.js 22 ve çalışan [BankLite API](https://github.com/Yagmurerol/BankLite.Api) (`http://localhost:5210`).

```bash
git clone https://github.com/Yagmurerol/banklite-client.git
cd banklite-client
npm ci
npm start
```

`http://localhost:4200` adresini Chrome, Edge veya Firefox ile açın. `/api` istekleri `proxy.conf.json` üzerinden API'ye gider.

| Komut | Ne yapar |
|---|---|
| `npm start` | Geliştirme sunucusu |
| `npm test` | Birim testleri |
| `npm run build` | Yayın sürümü (`dist/`) |

## Güvenlik

- Oturum, sunucunun yazdığı `HttpOnly` çerezdedir. Token `localStorage`'a yazılmaz, sayfadaki kod okuyamaz.
- Sayfa korumaları yalnızca görünüm içindir. Yetkiyi her istekte API kontrol eder.
- Transfer isteği bir idempotency anahtarı taşır; bağlantı kopup tekrar denense de para iki kez gitmez.
- 2FA QR kodu tarayıcıda çizilir, gizli anahtar başka bir siteye gönderilmez.
- `server.ts` içerik güvenlik politikası (CSP) uygular ve sayfanın başka siteye gömülmesini engeller.

Yayında arayüz ve API aynı alan adından, HTTPS ile sunulmalıdır; `/api` yolu API'ye yönlendirilir. Çerez başka türlü çalışmaz.
