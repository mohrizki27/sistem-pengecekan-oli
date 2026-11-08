"""Latih klasifikasi warna oli dengan transfer learning (MobileNetV2).

Pemakaian:
    python train.py                    # 15 epoch tahap 1 + 10 epoch fine-tuning
    python train.py --epochs 20 --finetune-epochs 0
"""
import argparse
import json

import numpy as np
import tensorflow as tf

from config import (BATCH_SIZE, IMG_SIZE, LABELS_PATH, MODEL_DIR, MODEL_PATH, SEED,
                    TRAIN_DIR, VAL_DIR)


def muat_data():
    train = tf.keras.utils.image_dataset_from_directory(
        TRAIN_DIR, image_size=IMG_SIZE, batch_size=BATCH_SIZE, seed=SEED)
    val = tf.keras.utils.image_dataset_from_directory(
        VAL_DIR, image_size=IMG_SIZE, batch_size=BATCH_SIZE, shuffle=False)
    kelas = train.class_names

    # Bobot kelas untuk menyeimbangkan dataset yang jumlah fotonya tidak sama.
    jumlah = np.zeros(len(kelas))
    for _, y in train:
        for i in y.numpy():
            jumlah[i] += 1
    bobot = {i: float(jumlah.sum() / (len(kelas) * max(c, 1))) for i, c in enumerate(jumlah)}

    auto = tf.data.AUTOTUNE
    return train.prefetch(auto), val.prefetch(auto), kelas, bobot


def bangun_model(n_kelas, pretrained=True):
    base = tf.keras.applications.MobileNetV2(
        input_shape=IMG_SIZE + (3,), include_top=False,
        weights="imagenet" if pretrained else None)
    base.trainable = False

    # Augmentasi fokus ke pencahayaan, karena itu masalah terbesar pada foto oli.
    # Tidak ada hue shift: warna adalah fitur utama, jangan diubah.
    model = tf.keras.Sequential([
        tf.keras.layers.Input(IMG_SIZE + (3,)),
        tf.keras.layers.RandomFlip("horizontal_and_vertical"),
        tf.keras.layers.RandomRotation(0.05),
        tf.keras.layers.RandomZoom(0.1),
        tf.keras.layers.RandomBrightness(0.25),
        tf.keras.layers.RandomContrast(0.25),
        tf.keras.layers.Rescaling(1 / 127.5, offset=-1),  # input mentah 0-255 di service
        base,
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(n_kelas, activation="softmax"),
    ])
    return model, base


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--epochs", type=int, default=15)
    ap.add_argument("--finetune-epochs", type=int, default=10)
    ap.add_argument("--tanpa-pretrained", action="store_true",
                    help="Jangan pakai bobot ImageNet (hanya untuk uji alur tanpa internet)")
    args = ap.parse_args()

    tf.keras.utils.set_random_seed(SEED)
    train, val, kelas, bobot = muat_data()
    print("Kelas:", kelas)
    print("Bobot kelas:", bobot)

    model, base = bangun_model(len(kelas), pretrained=not args.tanpa_pretrained)
    callbacks = [
        tf.keras.callbacks.EarlyStopping(monitor="val_loss", patience=4, restore_best_weights=True),
        tf.keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=2),
    ]

    # Tahap 1: latih kepala klasifikasi saja.
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-3),
                  loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    model.fit(train, validation_data=val, epochs=args.epochs,
              class_weight=bobot, callbacks=callbacks)

    # Tahap 2: fine-tuning sebagian lapisan atas dengan learning rate kecil.
    if args.finetune_epochs > 0:
        base.trainable = True
        for layer in base.layers[:-30]:
            layer.trainable = False
        model.compile(optimizer=tf.keras.optimizers.Adam(1e-5),
                      loss="sparse_categorical_crossentropy", metrics=["accuracy"])
        model.fit(train, validation_data=val, epochs=args.finetune_epochs,
                  class_weight=bobot, callbacks=callbacks)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    model.save(MODEL_PATH)
    LABELS_PATH.write_text(json.dumps(kelas, ensure_ascii=False, indent=2))
    print(f"Model disimpan: {MODEL_PATH}")
    print(f"Label disimpan: {LABELS_PATH}  (service membaca urutan kelas dari sini)")


if __name__ == "__main__":
    main()
