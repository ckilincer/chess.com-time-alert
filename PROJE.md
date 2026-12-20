# Chess.com Time Alert — proje

**Güncelleme:** 2026-12-20

## Ne bu, ne için
Chess.com'da oynarken süren azalınca seni sesle uyaran tarayıcı eklentisi: 1 dk, 45 sn ve 30 sn'de tak-tak; 20 sn altında sıfıra yaklaştıkça incelen ve hızlanan bip.

## Nasıl kurulu
Chrome'a "Paketlenmemiş öğe" olarak `D:\REPOS\Chess\sure-uyarisi` klasöründen yüklü. Kod GitHub'da herkese açık: ckilincer/chess.com-time-alert.

## Geliştirme planı
1. ✓ Eklenti ve ikon
2. ✓ GitHub'da herkese açık yayın
3. ✓ 60/45/30 sn tak-tak uyarısı
4. ✓ Sağdaki reklamı gizleme
5. ✓ Firefox paketi depoda, her sürümde otomatik güncellenir
6. ✓ Artan vuruşlar, yumuşak bup, rakip gongu
7. → Gerçek oyunda deneme

## Şu an
- 2026-12-20: v1.9 — 1:45'ten 0:30'a 1-5 artan kapı vuruşu, yumuşak "bup", rakip 0:15'te gong; sahte saatle denendi, seslerini senin onaylaman bekleniyor.
- 25 Kasım: kod değişmedi (v1.8). 22 Kasım'da bulut oturumu kuralları eklenmişti; bugün "istek sonda, erteleme yok" satırı güncellendi.
- 2026-11-20: Firefox paketi (v1.8) GitHub deposuna giriyor: `firefox/sure-uyarisi-firefox.zip`; her gönderimde koddan yeniden üretilir.
- 2026-11-20: v1.8 — sağdaki reklam gizleniyor; GitHub'a gönderiliyor.
- 2026-11-20: v1.7 — tak-tak sesi yeniden yapıldı (eskisi hoparlörde duyulmayacak kadar pesti); senin Chrome'unda sahte saatle denendi, sesi onayladın. GitHub'da (0e5c126).

## Senin yapacakların
1. Bir sonraki canlı oyununda vuruşları, bup'u ve gongu duyup duymadığını söyle.

## Sıradaki işler
- Canlı oyunda ses gelmezse teşhis göstergesiyle (data-ck-sure) saat okumayı incele.
