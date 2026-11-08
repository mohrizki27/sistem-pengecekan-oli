const aturan = require('../config/aturanOli');

/**
 * Menggabungkan warna oli (hasil ML), posisi dipstick, dan KM menjadi keputusan.
 * Fungsi murni: tidak memanggil jaringan, mudah diuji.
 *
 * @param {{warna: string, confidence: number, level: string, km: number}} input
 * @param {{confThreshold?: number, batasKm?: number}} [opsi]
 * @returns {{keputusan: string, catatan: string[]}}
 */
function putuskan({ warna, confidence, level, km }, opsi = {}) {
  const k = aturan.keputusan;
  const batasKm = opsi.batasKm ?? aturan.batasKmGanti;
  const confThreshold = opsi.confThreshold ?? 0.6;
  const catatan = [];

  // KM tidak bergantung pada foto, jadi tetap berlaku walaupun foto kurang jelas.
  const lewatKm = km >= batasKm;
  if (lewatKm) {
    catatan.push(`Jarak tempuh ${km} km sudah mencapai batas ${batasKm} km.`);
  }

  const fotoMeragukan = !(confidence >= confThreshold);

  if (fotoMeragukan) {
    if (lewatKm) return { keputusan: k.ganti, catatan };
    catatan.push('Keyakinan model rendah; ulangi foto di tempat lebih terang.');
    return { keputusan: k.fotoUlang, catatan };
  }

  if (warna === 'putih_keruh') {
    catatan.push('Oli keruh/putih menandakan kemungkinan tercampur air.');
    return { keputusan: k.gantiSegera, catatan };
  }

  if (warna === 'hitam_pekat') {
    catatan.push('Oli hitam pekat.');
    return { keputusan: k.ganti, catatan };
  }

  if (lewatKm) return { keputusan: k.ganti, catatan };

  if (level === 'lower') {
    catatan.push('Level oli di batas bawah.');
    return { keputusan: k.tambah, catatan };
  }

  if (level === 'upper') {
    catatan.push('Level oli berlebih; berisiko masuk ke ruang bakar. Konsultasikan ke bengkel.');
  }
  if (warna === 'coklat_muda') {
    catatan.push('Warna oli mulai menurun kualitasnya; pantau secara berkala.');
  }
  return { keputusan: k.biarkan, catatan };
}

module.exports = { putuskan };
