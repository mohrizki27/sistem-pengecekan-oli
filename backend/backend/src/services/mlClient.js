const config = require('../config');
const HttpError = require('./httpError');

/**
 * Kirim foto ke service ML (FastAPI) dan kembalikan {warna, confidence, ...}.
 * Memakai fetch/FormData/Blob bawaan Node 18+, tanpa dependensi tambahan.
 */
async function prediksiWarna(buffer, mimetype = 'image/jpeg', namaFile = 'dipstick.jpg') {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimetype }), namaFile);

  let res;
  try {
    res = await fetch(`${config.mlServiceUrl}/predict`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(config.mlTimeoutMs),
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new HttpError(504, 'Layanan analisis warna terlalu lama merespons. Coba lagi.');
    }
    throw new HttpError(503, 'Layanan analisis warna tidak tersedia. Pastikan ML service berjalan.');
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* respons bukan JSON */
  }

  if (!res.ok) {
    // Error dari FastAPI memakai field `detail`.
    const pesan = typeof body?.detail === 'string' ? body.detail : 'Gagal menganalisis foto.';
    if (res.status >= 400 && res.status < 500) throw new HttpError(res.status === 413 ? 413 : 400, pesan);
    throw new HttpError(502, pesan);
  }

  if (!body || typeof body.warna !== 'string' || typeof body.confidence !== 'number') {
    throw new HttpError(502, 'Respons layanan analisis warna tidak valid.');
  }
  return body;
}

async function cekKesehatan() {
  try {
    const res = await fetch(`${config.mlServiceUrl}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok ? await res.json() : { status: 'error' };
  } catch {
    return { status: 'tidak_terhubung' };
  }
}

module.exports = { prediksiWarna, cekKesehatan };
