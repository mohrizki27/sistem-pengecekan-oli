const config = require('../config');
const aturan = require('../config/aturanOli');
const HttpError = require('../services/httpError');
const { prediksiWarna } = require('../services/mlClient');
const { putuskan } = require('../services/ruleEngine');
const riwayat = require('../services/riwayatStore');

function validasiInput(body) {
  const level = String(body.level ?? '').toLowerCase();
  if (!aturan.levelValid.includes(level)) {
    throw new HttpError(400, `Level dipstick harus salah satu dari: ${aturan.levelValid.join(', ')}.`);
  }
  const km = Number(body.km);
  if (body.km === undefined || body.km === '' || !Number.isFinite(km) || km < 0 || km > 1_000_000) {
    throw new HttpError(400, 'KM harus berupa angka 0 atau lebih.');
  }
  return { level, km: Math.round(km) };
}

async function cekOli(req, res) {
  if (!req.file) throw new HttpError(400, 'Foto dipstick wajib diunggah (field "foto").');
  const { level, km } = validasiInput(req.body);

  const ml = await prediksiWarna(req.file.buffer, req.file.mimetype, req.file.originalname);
  const { keputusan, catatan } = putuskan(
    { warna: ml.warna, confidence: ml.confidence, level, km },
    { confThreshold: config.confThreshold },
  );

  const hasil = {
    warna: ml.warna,
    confidence: ml.confidence,
    level,
    km,
    keputusan,
    catatan,
  };

  // Gagal menyimpan riwayat tidak boleh menggagalkan hasil pengecekan.
  try {
    const tersimpan = await riwayat.tambah(hasil);
    hasil.id = tersimpan.id;
    hasil.waktu = tersimpan.waktu;
  } catch (err) {
    console.error('Gagal menyimpan riwayat:', err.message);
  }

  res.json(hasil);
}

module.exports = { cekOli };
