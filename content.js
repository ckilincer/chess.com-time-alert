// Chess.com Süre Uyarısı
//   Senin saatin (alt) akarken: 1:45 / 1:30 / 1:00 / 0:45 / 0:30'da 1-2-3-4-5 kez kapı vuruşu,
//   ESIK saniyenin altında giderek sıklaşan kurbağa vraklaması (vrak.wav), son SUREKLI_ESIK saniyede aralıksız.
//   Rakibin saati (üst) akarken GONG_ESIK saniyeye inince bir gong.
(() => {
  'use strict';

  // ---- Ayarlar ----
  const TAK_PLAN = [[105, 1], [90, 2], [60, 3], [45, 4], [30, 5]]; // [saniye, vuruş sayısı]
  const TAK_SES = 0.7;      // vuruş ses düzeyi 0..1
  const TAK_ARA = 0.2;      // iki vuruş arası (sn)
  const ESIK = 20;          // vraklama başlangıcı (saniye)
  const SES = 0.8;          // vraklama ses düzeyi 0..1
  const ARALIK_BAS = 1000;  // 20 sn'de iki vrak arası (ms, başlangıçtan başlangıca)
  const SUREKLI_ESIK = 5;   // bu saniyenin altında vraklar arka arkaya, aralıksız
  const GONG_ESIK = 15;     // rakibin bu saniyeye inince gong
  const GONG_SES = 0.5;     // gong ses düzeyi 0..1
  const ATLAMA = 2.5;       // tek okumada bundan fazla azalma = sayfa yüklendi / oyun değişti, akış sayılmaz (sn)

  let ctx = null;
  let bipSay = 0, takSay = 0, vurusSay = 0, gongSay = 0;
  function sesBaglami() {
    if (!ctx) { try { ctx = new AudioContext(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // Tarayıcı sesi ancak sayfada bir tıklama/tuştan sonra açar; taş oynatmak yeterli.
  ['pointerdown', 'keydown'].forEach(t =>
    addEventListener(t, sesBaglami, { capture: true, passive: true }));

  function hazir() {
    const c = sesBaglami();
    return c && c.state === 'running' ? c : null;
  }

  // Tek sinüs kısmi ton: yumuşak giriş, üstel sönüm. (Hoparlör ~300 Hz altını çalmaz: ana ses ondan yüksek.)
  function kismi(c, t0, frek, duzey, sure, giris, f2) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frek, t0);
    if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t0 + sure);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(duzey, t0 + giris);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + sure + 0.02);
  }

  // Kurbağa vraklaması: eklentideki vrak.wav (0,3 sn; SITE-PANEL'deki komut bitiş sesiyle aynı).
  // Dosya bir kez okunur, ses bağlamı açılınca çözülür. Aralıksız kipte her vrak bir öncekinin
  // bittiği ana, ses saatine göre (zamanlayıcı titremesi olmadan) yerleştirilir.
  const api = (typeof browser !== 'undefined' && browser.runtime) ? browser : chrome;
  let vrakHam = null, vrakTampon = null, vrakCozuluyor = false, sonrakiVrak = 0;
  fetch(api.runtime.getURL('vrak.wav')).then(y => y.arrayBuffer()).then(b => { vrakHam = b; }).catch(() => {});

  function vrakHazir(c) {
    if (vrakTampon || vrakCozuluyor || !vrakHam) return vrakTampon;
    vrakCozuluyor = true;
    c.decodeAudioData(vrakHam.slice(0)).then(t => { vrakTampon = t; }).catch(() => {})
      .finally(() => { vrakCozuluyor = false; });
    return null;
  }

  // Vrak çalar; çalınan sesin süresini (sn) döndürür, çalamazsa 0.
  function vrak(arka) {
    const c = hazir();
    if (!c) return 0;
    const tampon = vrakHazir(c);
    if (!tampon) return 0;
    bipSay++;
    const kaynak = c.createBufferSource();
    kaynak.buffer = tampon;
    const g = c.createGain();
    g.gain.value = SES;
    kaynak.connect(g).connect(c.destination);
    const bas = arka ? Math.max(c.currentTime + 0.005, sonrakiVrak) : c.currentTime;
    kaynak.start(bas);
    sonrakiVrak = bas + tampon.duration;
    return tampon.duration;
  }

  // Kapıya vurma sesi: üç tahta rezonansı + kısa, keskin gürültü darbesi.
  function vurus(c, t0) {
    vurusSay++;
    [[330, 280, 0.5, 0.09], [620, 540, 1.0, 0.07], [1150, 1000, 0.45, 0.04]].forEach(([f1, f2, kat, sure]) =>
      kismi(c, t0, f1, TAK_SES * kat, sure, 0.002, f2));

    const n = Math.floor(c.sampleRate * 0.02);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const v = buf.getChannelData(0);
    for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const gurultu = c.createBufferSource();
    gurultu.buffer = buf;
    const filtre = c.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = 2500;
    filtre.Q.value = 0.8;
    const g2 = c.createGain();
    g2.gain.value = TAK_SES * 1.4;
    gurultu.connect(filtre).connect(g2).connect(c.destination);
    gurultu.start(t0);
  }

  function kapiCal(adet) {
    const c = hazir();
    if (!c) return;
    takSay++;
    const t = c.currentTime + 0.01;
    for (let i = 0; i < adet; i++) vurus(c, t + i * TAK_ARA);
  }

  // Gong: uyumsuz kısmi tonlar, uzun sönüm (yüksek kısmiler erken söner).
  function gong() {
    const c = hazir();
    if (!c) return;
    gongSay++;
    const t = c.currentTime + 0.01;
    [[1, 1.0, 3.0], [1.52, 0.7, 2.6], [2.0, 0.55, 2.2], [2.74, 0.4, 1.6], [3.4, 0.3, 1.2], [4.2, 0.2, 0.9]]
      .forEach(([oran, kat, sure]) => kismi(c, t, 190 * oran, GONG_SES * kat * 0.5, sure, 0.012));
  }

  function saniye(el) {
    const m = el.textContent.match(/(?:(\d+):)?(\d+):(\d{2})(?:\.(\d))?/);
    if (!m) return null;
    return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? +m[4] / 10 : 0);
  }

  // Saat izleyici. Akıyor = sırası (clock-player-turn) VE süre son 1.3 sn içinde azaldı.
  // (Bitmiş oyunda sınıf kalıyor ama süre azalmıyor → ses yok.)
  function saatIzle(yer) {
    let onceki = null, sonAzalma = -Infinity; // 0 olsaydı sayfa açılışının ilk 1,3 sn'si "akıyor" sayılırdı
    return () => {
      const el = document.querySelector('.clock-component.clock-' + yer) ||
                 document.querySelector('[class*="clock-' + yer + '"]');
      if (!el) { onceki = null; return null; }
      const s = saniye(el);
      if (s === null) return null;
      const simdi = performance.now();
      // Yalnız küçük azalma akıştır. Sayfa açılışında saat 2:00'dan 0:00'a atlar: bu akış değil
      // (2026-12-26: bitmiş oyun sayfası açılınca 5 vuruş çalıyordu).
      if (onceki !== null && s < onceki && onceki - s <= ATLAMA) sonAzalma = simdi;
      onceki = s;
      const sira = el.classList.contains('clock-player-turn');
      return { s, akiyor: sira && (simdi - sonAzalma < 1300) };
    };
  }
  const benim = saatIzle('bottom');
  const rakip = saatIzle('top');

  // Eşik geçişi: önceki > e && şimdi <= e (yalnız saat akarken). Süre atlarsa (ör. sayfa yeni açıldı) çalmaz.
  let takOnceki = null, gongOnceki = null;

  // Teşhis: durum <html data-ck-sure="..."> özniteliğinde (konsoldan okunur, sayfayı etkilemez).
  function isaretle(d, r) {
    try {
      document.documentElement.dataset.ckSure = JSON.stringify({
        v: '2.1', saat: d ? d.s : null, akiyor: d ? d.akiyor : null, rakip: r ? r.s : null,
        ses: ctx ? ctx.state : 'yok', bip: bipSay, tak: takSay, vurus: vurusSay, gong: gongSay });
    } catch (e) {}
  }

  function dongu() {
    const d = benim();
    const r = rakip();
    isaretle(d, r);

    if (!r) gongOnceki = null;
    else {
      if (r.akiyor && gongOnceki !== null && gongOnceki - r.s <= ATLAMA &&
          gongOnceki > GONG_ESIK && r.s <= GONG_ESIK) gong();
      gongOnceki = r.s;
    }

    if (!d) takOnceki = null;
    else {
      if (d.akiyor && takOnceki !== null && takOnceki - d.s <= ATLAMA) {
        const gecilen = TAK_PLAN.filter(([e]) => takOnceki > e && d.s <= e);
        if (gecilen.length) kapiCal(gecilen[gecilen.length - 1][1]);
      }
      takOnceki = d.s;
    }

    if (d && d.akiyor && d.s > 0 && d.s <= ESIK) {
      const surekli = d.s <= SUREKLI_ESIK;
      const sure = vrak(surekli);                       // sn; 0 = ses henüz hazır değil
      const sesMs = (sure || 0.3) * 1000;
      let aralik;
      if (surekli) {
        // Aralıksız: bir sonraki vrak ses saatinde arka arkaya yerleşir; döngü onu biraz önce kurar.
        aralik = Math.max(50, sesMs - 80);
      } else {
        // 20 sn → 5 sn: aralık ARALIK_BAS'tan ses süresine iner (karesel: sona doğru hızlanma artar).
        const oran = (d.s - SUREKLI_ESIK) / (ESIK - SUREKLI_ESIK); // 1 → 0
        aralik = sesMs + (ARALIK_BAS - sesMs) * oran * oran;
        sonrakiVrak = 0;
      }
      setTimeout(dongu, sure ? aralik : 150);
    } else {
      setTimeout(dongu, 150);
    }
  }
  dongu();
})();
