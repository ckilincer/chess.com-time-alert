# Chess.com Time Alert — Chess.com süre uyarısı

Chess.com'da oynarken süreni sesle hatırlatan küçük bir tarayıcı eklentisi:

- **Senin saatin:** 1:45'te 1, 1:30'da 2, 1:00'da 3, 0:45'te 4, 0:30'da 5 kapı vuruşu; 0:20'nin altında giderek sıklaşan kurbağa vraklaması, son 5 saniyede aralıksız "vrakvrakvrak".
- **Rakibin saati:** 0:15'e inince bir gong.

*A tiny browser extension that knocks 1–5 times as **your** Chess.com clock passes 1:45, 1:30, 1:00, 0:45 and 0:30, croaks like a frog below 20 seconds — faster and faster, nonstop in the last 5, and strikes a gong when your opponent drops to 15 seconds — the pitch rises and the beeps speed up as time runs out. English below.*

![ikon](icons/icon128.png)

## Kurulum

**Chrome, Edge, Brave, Opera, Vivaldi**

1. Depoyu indir: **Code → Download ZIP**, klasöre çıkar.
2. Tarayıcıda eklenti sayfasını aç (`chrome://extensions`, `edge://extensions` …).
3. **Geliştirici modu**'nu aç → **Paketlenmemiş öğe yükle** → çıkardığın klasörü seç.
4. Açık chess.com sekmesini yenile.

**Firefox (140+)** — `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → `manifest.json` ya da hazır paket `firefox/sure-uyarisi-firefox.zip`. Paket her sürümde koddan otomatik üretilir (`python firefox_paket.py`); imzasız olduğu için Firefox'u kapatınca kaldırılır, kalıcı kurulum Mozilla imzası ister.
Geçici yükleme tarayıcı kapanınca silinir; kalıcı kurulum için eklenti addons.mozilla.org'da imzalatılmalıdır.

## Nasıl çalışır

- Alttaki (senin) ve üstteki (rakip) saati okur; her uyarı yalnız **o saat akarken** çalar.
- Bitmiş oyunlarda ve analizde ses yok.
- Tarayıcılar sesi sayfada bir tıklamadan sonra açar; ilk taşını oynamak yeterli.
- Oyun ve oyna sayfalarında sağ sütundaki reklamı gizler (`reklam.css`; istemiyorsan `manifest.json`'dan `"css"` satırını sil).
- Ağ isteği yapmaz, veri toplamaz, hiçbir izin istemez; yalnız `https://www.chess.com/*` üzerinde çalışır.

## Ayarlar

`content.js` dosyasının başında:

| Ayar | Varsayılan |
|---|---|
| `TAK_PLAN` ([sn, vuruş]) | 105→1, 90→2, 60→3, 45→4, 30→5 |
| `TAK_SES` (0–1) | 0.7 |
| `ESIK` (vraklama başlangıcı, sn) | 20 |
| `SES` (vraklama, 0–1) | 0.8 |
| `ARALIK_BAS` (20 sn'de vrak aralığı, ms) | 1000 |
| `SUREKLI_ESIK` (aralıksız vraklama, sn) | 5 |
| `GONG_ESIK` (rakip, sn) | 15 |
| `GONG_SES` (0–1) | 0.5 |

Değiştirdikten sonra eklenti sayfasında eklentiyi yenile (↻).

---

## English

**Install (Chromium browsers):** Code → Download ZIP → unzip → open `chrome://extensions` → enable *Developer mode* →
*Load unpacked* → pick the folder → reload chess.com.
**Firefox 140+:** `about:debugging` → *Load Temporary Add-on* → `manifest.json`, or the ready-made package `firefox/sure-uyarisi-firefox.zip` (rebuilt from source on every release by `firefox_paket.py`; unsigned, so it is removed when Firefox closes).

**How it works:** reads both clocks; each cue plays only while that clock is running.
Also hides the right-hand ad column (`reklam.css`). No network requests, no data collection, no permissions. Tweak knock points, threshold, volume, pitch and tempo at the top of `content.js`.

*Not affiliated with or endorsed by Chess.com.*

## Lisans / License

MIT — bkz. [LICENSE](LICENSE).
