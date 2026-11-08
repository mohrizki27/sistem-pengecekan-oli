"""Evaluasi model pada data validasi: laporan, confusion matrix, dan kesalahan berbahaya.

Pemakaian:
    python evaluate.py
"""
import json

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix

from config import (IMG_SIZE, KELAS_AMAN, KELAS_BERBAHAYA, LABELS_PATH, MODEL_PATH,
                    REPORT_DIR, VAL_DIR)


def main():
    kelas = json.loads(LABELS_PATH.read_text())
    model = tf.keras.models.load_model(MODEL_PATH)
    val = tf.keras.utils.image_dataset_from_directory(
        VAL_DIR, image_size=IMG_SIZE, batch_size=16, shuffle=False, class_names=kelas)

    y_true = np.concatenate([y.numpy() for _, y in val])
    y_pred = np.argmax(model.predict(val), axis=1)

    print(classification_report(y_true, y_pred, target_names=kelas, digits=3))
    cm = confusion_matrix(y_true, y_pred, labels=range(len(kelas)))

    # Kesalahan paling berbahaya: oli rusak terbaca sebagai oli bagus.
    bahaya = 0
    for i, k_asli in enumerate(kelas):
        for j, k_pred in enumerate(kelas):
            if k_asli in KELAS_BERBAHAYA and k_pred in KELAS_AMAN:
                bahaya += cm[i, j]
    print(f"Kesalahan berbahaya (oli rusak dibaca bagus): {bahaya} dari {len(y_true)} foto")

    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(6, 5))
    ax.imshow(cm, cmap="Blues")
    ax.set_xticks(range(len(kelas)), kelas, rotation=30, ha="right")
    ax.set_yticks(range(len(kelas)), kelas)
    ax.set_xlabel("Prediksi")
    ax.set_ylabel("Sebenarnya")
    for i in range(len(kelas)):
        for j in range(len(kelas)):
            ax.text(j, i, cm[i, j], ha="center", va="center",
                    color="white" if cm[i, j] > cm.max() / 2 else "black")
    fig.tight_layout()
    out = REPORT_DIR / "confusion_matrix.png"
    fig.savefig(out, dpi=150)
    print(f"Confusion matrix: {out}")


if __name__ == "__main__":
    main()
