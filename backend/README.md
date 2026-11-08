# Backend - Kahe Garasi Cek Oli

Express 5. Menerima foto dipstick + level + KM, meminta ML service membaca warna oli,
lalu rule engine memutuskan: GANTI / TAMBAH / BIARKAN.

## Menjalankan

```bash
npm install
copy .env.example .env      # Windows (Linux/Mac: cp)
npm run dev
```

Butuh Node 18+. ML service (`ml/`) sebaiknya sudah jalan di `ML_SERVICE_URL`
(default `http://localhost:8000`). Tanpa ML service, `/api/cek-oli` membalas 503 dengan pesan jelas.

## Endpoint

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/health` | Status backend + ML service |
| POST | `/api/cek-oli` | multipart: `foto` (gambar), `level` (`lower`/`middle`/`upper`), `km` (angka) |
| GET | `/api/riwayat?limit=50` | Daftar pengecekan terbaru |
| DELETE | `/api/riwayat` | Hapus semua riwayat |

Respons `POST /api/cek-oli`:

```json
{
  "warna": "hitam_pekat",
  "confidence": 0.93,
  "level": "middle",
  "km": 1200,
  "keputusan": "GANTI",
  "catatan": ["Oli hitam pekat."],
  "id": "…",
  "waktu": "2026-11-08T08:00:00.000Z"
}
```

Semua error berbentuk `{ "message": "..." }` (dibaca langsung oleh frontend):
400 input salah, 413 foto terlalu besar, 502 respons ML tidak valid, 503 ML mati, 504 ML timeout.

## Aturan keputusan (`src/services/ruleEngine.js`)

Urutan prioritas:

1. KM >= batas (default 5.000) -> **GANTI**, walau foto kurang jelas.
2. Keyakinan model di bawah ambang (default 0,60) -> **FOTO KURANG JELAS, coba ulangi**.
3. Warna putih/keruh -> **GANTI SEGERA (oli tercampur air)**.
4. Warna hitam pekat -> **GANTI**.
5. Level lower -> **TAMBAH OLI**.
6. Selain itu -> **BIARKAN** (dengan catatan jika level upper atau warna coklat muda).

Batas KM dan ambang diubah lewat `.env` (`BATAS_KM_GANTI`, `CONF_THRESHOLD`), bukan di kode.
Batas 5.000 km hanya acuan umum; ikuti rekomendasi pabrikan dan jenis oli mobil Anda.

## Struktur

```
backend/
├── index.js                  # entry point
├── src/
│   ├── app.js                # middleware, rute, (produksi) sajikan frontend/dist
│   ├── config/               # env + aturanOli.js
│   ├── routes/ controllers/
│   ├── services/             # ruleEngine, mlClient, riwayatStore
│   └── middlewares/          # upload (multer), errorHandler
├── data/                     # riwayat.json (otomatis dibuat, di-gitignore)
└── test/                     # npm test
```

## Catatan

- Foto hanya diproses di memori dan **tidak disimpan**. Hanya hasil pengecekan yang masuk riwayat.
- Riwayat disimpan di `data/riwayat.json` (maks. 500 data) agar tidak perlu database dulu.
  Antarmuka `riwayatStore.js` kecil (`tambah`, `daftar`, `hapusSemua`) sehingga mudah diganti ke MySQL/MongoDB.
- Belum ada autentikasi. Tambahkan sebelum dipublikasikan ke internet.
- Produksi: jalankan `npm run build` di `frontend/`; jika `frontend/dist` ada, backend otomatis menyajikannya.
