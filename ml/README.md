# ML - Klasifikasi Warna Oli

Mengklasifikasikan foto dipstick ke 4 kelas warna:
`kuning_kecoklatan`, `coklat_muda`, `hitam_pekat`, `putih_keruh`.

Level dipstick dan KM tidak diproses di sini; keduanya ditangani rule engine di backend Express.

## Setup (Windows)

```bash
cd ml
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Catatan: TensorFlow di Windows native butuh Python 3.9 - 3.12 (cek versi TensorFlow yang
terbaru). Jika `pip install tensorflow` gagal, pakai Python 3.11/3.12 atau WSL2.

## Alur kerja

1. **Kumpulkan foto** ke `dataset_raw/<kelas>/` (target 150-300 foto per kelas):
   ```
   dataset_raw/
   ├── kuning_kecoklatan/
   ├── coklat_muda/
   ├── hitam_pekat/
   └── putih_keruh/
   ```
2. **Bagi train/val**: `python split_dataset.py`
3. **(Opsional) Baseline cepat**: `python baseline_hsv.py`
4. **Latih model**: `python train.py`
5. **Evaluasi**: `python evaluate.py` (hasil di `reports/confusion_matrix.png`)
6. **Jalankan service**: `uvicorn ml_service:app --port 8000`

Cek cepat service: buka `http://localhost:8000/health` dan `http://localhost:8000/docs`.

## Tips foto

- Latar putih (lap/tisu putih), cahaya terang merata, tanpa blitz langsung.
- Fokus ke bagian dipstick yang basah oli.
- Variasikan: jenis mobil, oli mineral/sintetis, bensin/diesel, oli dingin/panas.
- Pisahkan foto dari mobil/sesi yang sama ke satu sisi saja (train atau val) jika memungkinkan,
  agar hasil validasi tidak terlalu optimistis.

## Yang perlu diperhatikan

- **Kesalahan berbahaya** (oli rusak terbaca bagus) dicetak oleh `evaluate.py`. Targetkan 0.
- `labels.json` dibuat oleh `train.py` dan dibaca service. Jangan hardcode urutan kelas.
- Respons `/predict`: `warna`, `confidence`, `yakin`, `probabilitas`. Backend sebaiknya meminta
  foto ulang jika `confidence` di bawah ambang (`CONF_THRESHOLD` di `config.py`, default 0.60).
- Latih ulang berkala dengan foto yang salah prediksi.

## Uji pipeline tanpa foto asli

`python make_synthetic_dataset.py` membuat gambar sintetis hanya untuk memastikan skrip
berjalan. **Hasilnya tidak bermakna**; hapus `dataset_raw/`, `dataset/`, dan `models/` sebelum
memakai data asli.
