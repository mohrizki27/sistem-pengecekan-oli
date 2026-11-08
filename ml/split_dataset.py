"""Bagi foto di dataset_raw/<kelas>/ menjadi dataset/train dan dataset/val.

Pemakaian:
    python split_dataset.py
"""
import random
import shutil

from config import DATASET_DIR, KELAS, RAW_DIR, SEED, TRAIN_DIR, VAL_DIR, VAL_RATIO

EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def main():
    random.seed(SEED)
    if DATASET_DIR.exists():
        shutil.rmtree(DATASET_DIR)

    total = {}
    for kelas in KELAS:
        src = RAW_DIR / kelas
        if not src.is_dir():
            print(f"[!] Folder tidak ada: {src}")
            continue
        files = sorted(p for p in src.iterdir() if p.suffix.lower() in EXT)
        random.shuffle(files)
        n_val = max(1, int(len(files) * VAL_RATIO)) if len(files) > 1 else 0

        for sub, subset in (("val", files[:n_val]), ("train", files[n_val:])):
            out = DATASET_DIR / sub / kelas
            out.mkdir(parents=True, exist_ok=True)
            for f in subset:
                shutil.copy2(f, out / f.name)
        total[kelas] = (len(files) - n_val, n_val)

    print(f"{'kelas':<20}{'train':>8}{'val':>8}")
    for k, (t, v) in total.items():
        print(f"{k:<20}{t:>8}{v:>8}")
        if t < 100:
            print(f"   [!] {k}: kurang dari 100 foto train, akurasi bisa tidak stabil.")


if __name__ == "__main__":
    main()
