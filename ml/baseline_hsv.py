"""Baseline ringan: fitur warna (HSV + Lab) + Random Forest. Tanpa deep learning.

Berguna untuk membandingkan: kalau baseline ini sudah cukup akurat, model deep learning
mungkin tidak perlu. Pakai juga untuk mengecek kualitas dataset.

Pemakaian:
    python baseline_hsv.py
"""
import joblib
import numpy as np
from PIL import Image, ImageOps
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

from config import BASELINE_PATH, MODEL_DIR, TRAIN_DIR, VAL_DIR

EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def fitur(path):
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB").resize((128, 128))
    w, h = img.size
    # Ambil bagian tengah gambar, tempat dipstick biasanya berada.
    img = img.crop((w // 4, h // 4, 3 * w // 4, 3 * h // 4))
    hsv = np.asarray(img.convert("HSV"), dtype="float32").reshape(-1, 3)
    rgb = np.asarray(img, dtype="float32").reshape(-1, 3)
    f = []
    for arr in (hsv, rgb):
        f += list(arr.mean(0)) + list(arr.std(0)) + list(np.percentile(arr, [10, 50, 90], axis=0).ravel())
    return f


def muat(folder):
    X, y = [], []
    for kelas_dir in sorted(p for p in folder.iterdir() if p.is_dir()):
        for f in kelas_dir.iterdir():
            if f.suffix.lower() in EXT:
                X.append(fitur(f))
                y.append(kelas_dir.name)
    return np.array(X), np.array(y)


def main():
    Xtr, ytr = muat(TRAIN_DIR)
    Xva, yva = muat(VAL_DIR)
    clf = RandomForestClassifier(n_estimators=300, class_weight="balanced", random_state=42, n_jobs=-1)
    clf.fit(Xtr, ytr)
    print(classification_report(yva, clf.predict(Xva), digits=3))
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(clf, BASELINE_PATH)
    print(f"Baseline disimpan: {BASELINE_PATH}")


if __name__ == "__main__":
    main()
