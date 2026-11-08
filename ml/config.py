"""Konfigurasi bersama untuk semua skrip ML."""
from pathlib import Path

BASE = Path(__file__).parent

# Folder
RAW_DIR = BASE / "dataset_raw"      # foto asli: dataset_raw/<kelas>/*.jpg
DATASET_DIR = BASE / "dataset"      # hasil split: dataset/train, dataset/val
TRAIN_DIR = DATASET_DIR / "train"
VAL_DIR = DATASET_DIR / "val"
MODEL_DIR = BASE / "models"
REPORT_DIR = BASE / "reports"

# Berkas model
MODEL_PATH = MODEL_DIR / "oli_model.keras"
LABELS_PATH = MODEL_DIR / "labels.json"       # urutan kelas dari training
BASELINE_PATH = MODEL_DIR / "baseline_hsv.joblib"

# Kelas (nama folder). Urutan final tetap diambil dari training lalu disimpan ke labels.json.
KELAS = ["kuning_kecoklatan", "coklat_muda", "hitam_pekat", "putih_keruh"]

# Kelas yang kesalahannya paling berbahaya: oli rusak dibaca sebagai oli bagus.
KELAS_BERBAHAYA = {"hitam_pekat", "putih_keruh"}
KELAS_AMAN = {"kuning_kecoklatan"}

IMG_SIZE = (224, 224)
BATCH_SIZE = 16
SEED = 42
VAL_RATIO = 0.2

# Layanan prediksi
MAX_UPLOAD_MB = 8
CONF_THRESHOLD = 0.60   # di bawah ini backend sebaiknya meminta foto ulang
