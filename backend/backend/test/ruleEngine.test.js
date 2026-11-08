const test = require('node:test');
const assert = require('node:assert/strict');
const { putuskan } = require('../src/services/ruleEngine');

const base = { warna: 'kuning_kecoklatan', confidence: 0.95, level: 'middle', km: 1000 };
const hasil = (o) => putuskan({ ...base, ...o }).keputusan;

test('oli bagus, level tengah, KM rendah -> BIARKAN', () => {
  assert.equal(hasil({}), 'BIARKAN');
});

test('putih keruh -> GANTI SEGERA', () => {
  assert.match(hasil({ warna: 'putih_keruh' }), /^GANTI SEGERA/);
});

test('hitam pekat -> GANTI', () => {
  assert.equal(hasil({ warna: 'hitam_pekat' }), 'GANTI');
});

test('KM mencapai batas -> GANTI walau warna bagus', () => {
  assert.equal(hasil({ km: 5000 }), 'GANTI');
  assert.equal(hasil({ km: 4999 }), 'BIARKAN');
});

test('level lower -> TAMBAH OLI', () => {
  assert.equal(hasil({ level: 'lower' }), 'TAMBAH OLI');
});

test('level lower tapi hitam pekat -> GANTI (ganti lebih prioritas)', () => {
  assert.equal(hasil({ level: 'lower', warna: 'hitam_pekat' }), 'GANTI');
});

test('confidence rendah -> minta foto ulang', () => {
  assert.match(hasil({ confidence: 0.3 }), /^FOTO/);
});

test('confidence rendah tapi KM lewat batas -> tetap GANTI', () => {
  assert.equal(hasil({ confidence: 0.3, km: 6000 }), 'GANTI');
});

test('confidence NaN dianggap rendah', () => {
  assert.match(hasil({ confidence: NaN }), /^FOTO/);
});

test('level upper memberi catatan tetapi tetap BIARKAN', () => {
  const r = putuskan({ ...base, level: 'upper' });
  assert.equal(r.keputusan, 'BIARKAN');
  assert.ok(r.catatan.some((c) => /berlebih/i.test(c)));
});

test('batas KM bisa dikonfigurasi', () => {
  assert.equal(putuskan({ ...base, km: 8000 }, { batasKm: 10000 }).keputusan, 'BIARKAN');
});
