"""HANYA UNTUK UJI PIPELINE. Membuat gambar sintetis (bukan foto oli asli) ke dataset_raw/.

Hasil training dari data ini TIDAK bermakna. Hapus isi dataset_raw/ dan dataset/ sebelum
memakai foto asli.

Pemakaian:
    python make_synthetic_dataset.py --per-kelas 40
"""
import argparse
import random

from PIL import Image, ImageDraw, ImageFilter

from config import RAW_DIR

# Warna dasar perkiraan tiap kelas (R, G, B)
WARNA = {
    "kuning_kecoklatan": (201, 138, 27),
    "coklat_muda": (168, 101, 42),
    "hitam_pekat": (28, 24, 22),
    "putih_keruh": (222, 216, 200),
}


def buat(warna, size=256):
    bg = random.randint(200, 255)
    img = Image.new("RGB", (size, size), (bg, bg, bg))
    d = ImageDraw.Draw(img)
    jitter = lambda c: max(0, min(255, c + random.randint(-18, 18)))
    w = tuple(jitter(c) for c in warna)
    x0 = random.randint(60, 100)
    d.rectangle([x0, 20, x0 + 70, size - 20], fill=(235, 235, 235))
    d.rectangle([x0, random.randint(60, 140), x0 + 70, size - 20], fill=w)
    img = img.filter(ImageFilter.GaussianBlur(random.uniform(0, 1.5)))
    f = random.uniform(0.75, 1.15)  # variasi pencahayaan
    return img.point(lambda v: min(255, int(v * f)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--per-kelas", type=int, default=40)
    args = ap.parse_args()
    random.seed(1)
    for kelas, warna in WARNA.items():
        out = RAW_DIR / kelas
        out.mkdir(parents=True, exist_ok=True)
        for i in range(args.per_kelas):
            buat(warna).save(out / f"sintetis_{i:03d}.jpg", quality=90)
    print(f"Dibuat {args.per_kelas} gambar sintetis per kelas di {RAW_DIR}")


if __name__ == "__main__":
    main()
