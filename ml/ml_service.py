"""Service prediksi warna oli (FastAPI).

Jalankan:
    uvicorn ml_service:app --port 8000
"""
import io
import json

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError

from config import CONF_THRESHOLD, IMG_SIZE, LABELS_PATH, MAX_UPLOAD_MB, MODEL_PATH

app = FastAPI(title="Kahe Garasi - ML Warna Oli")

_model = None
_kelas = None


def get_model():
    """Muat model sekali saja (lazy), supaya service tetap bisa start tanpa model."""
    global _model, _kelas
    if _model is None:
        if not MODEL_PATH.exists() or not LABELS_PATH.exists():
            raise HTTPException(503, "Model belum dilatih. Jalankan train.py terlebih dahulu.")
        import tensorflow as tf
        _model = tf.keras.models.load_model(MODEL_PATH)
        _kelas = json.loads(LABELS_PATH.read_text())
    return _model, _kelas


@app.get("/health")
def health():
    return {"status": "ok", "model_siap": MODEL_PATH.exists() and LABELS_PATH.exists()}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"Ukuran foto maksimal {MAX_UPLOAD_MB} MB.")

    try:
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img).convert("RGB").resize(IMG_SIZE)
    except (UnidentifiedImageError, OSError):
        raise HTTPException(400, "File bukan gambar yang valid.")

    model, kelas = get_model()
    x = np.expand_dims(np.asarray(img, dtype="float32"), 0)  # 0-255, Rescaling ada di dalam model
    p = model.predict(x, verbose=0)[0]
    i = int(np.argmax(p))

    return {
        "warna": kelas[i],
        "confidence": float(p[i]),
        "yakin": bool(p[i] >= CONF_THRESHOLD),
        "probabilitas": {k: float(v) for k, v in zip(kelas, p)},
    }
