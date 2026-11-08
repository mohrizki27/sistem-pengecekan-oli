// Aturan bisnis pengecekan oli. Ubah di sini (atau lewat .env), bukan di kode rule engine.
require('dotenv').config();

const batasKm = Number(process.env.BATAS_KM_GANTI);

module.exports = {
  // Batas jarak tempuh sejak ganti oli terakhir. Ikuti rekomendasi pabrikan mobil.
  batasKmGanti: Number.isFinite(batasKm) && batasKm > 0 ? batasKm : 5000,

  levelValid: ['lower', 'middle', 'upper'],

  warnaValid: ['kuning_kecoklatan', 'coklat_muda', 'hitam_pekat', 'putih_keruh'],

  // Teks keputusan. Frontend membaca awalannya: GANTI*, TAMBAH*, FOTO*, BIARKAN*.
  keputusan: {
    gantiSegera: 'GANTI SEGERA (oli tercampur air)',
    ganti: 'GANTI',
    tambah: 'TAMBAH OLI',
    biarkan: 'BIARKAN',
    fotoUlang: 'FOTO KURANG JELAS, coba ulangi',
  },
};
