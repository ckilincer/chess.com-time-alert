"""
Betik testi (revizyon.bat çalıştırır): Firefox paketini güncel koddan yeniden üretir ve doğrular.
Commit'ten önce koştuğu için güncellenen zip aynı gönderime girer; paket bir daha eskimez.
"""
import json
import pathlib
import shutil
import sys
import zipfile

# Eklenti klasörüne __pycache__ yazılmasın: Chrome "_" ile başlayan dosya/klasör içeren eklentiyi
# YÜKLEMEZ ("Filenames starting with _ are reserved"). 2026-12-20: bu testin bıraktığı
# __pycache__ yüzünden v1.9 yüklenemedi.
sys.dont_write_bytecode = True

KOK = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK))
import firefox_paket  # noqa: E402

# Eski koşulardan kalan __pycache__ temizlenir; başka "_" ile başlayan ad varsa test düşer.
for yol in sorted(KOK.rglob("_*")):
    if ".git" in yol.relative_to(KOK).parts:
        continue
    if yol.name == "__pycache__" and yol.is_dir():
        shutil.rmtree(yol, ignore_errors=True)

surum, dosyalar, degisti = firefox_paket.uret()
with zipfile.ZipFile(firefox_paket.HEDEF) as z:
    adlar = sorted(z.namelist())
    m = json.loads(z.read("manifest.json"))
    ayni = all(z.read(f) == (KOK / f).read_bytes() for f in dosyalar)

hatalar = []
if adlar != dosyalar:
    hatalar.append(f"zip içeriği {adlar} != beklenen {dosyalar}")
if m["version"] != surum:
    hatalar.append(f"zip sürümü {m['version']} != manifest {surum}")
if not ayni:
    hatalar.append("zip'teki dosyalar klasördekilerle aynı değil")
if "gecko" not in m.get("browser_specific_settings", {}):
    hatalar.append("manifest'te browser_specific_settings.gecko yok (Firefox kimliği)")

alt_cizgi = [str(y.relative_to(KOK)) for y in KOK.rglob("_*")
             if ".git" not in y.relative_to(KOK).parts]
if alt_cizgi:
    hatalar.append(f"Chrome yükleyemez, '_' ile başlayan ad var: {alt_cizgi}")
if hatalar:
    print("KALDI: " + "; ".join(hatalar))
    sys.exit(1)
print(f"ok: firefox paketi v{surum}, {len(dosyalar)} dosya ({'yeniden üretildi' if degisti else 'güncel'})")
