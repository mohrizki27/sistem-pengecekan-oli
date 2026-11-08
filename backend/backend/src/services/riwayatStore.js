const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

// Penyimpanan sederhana berbasis file JSON agar tidak perlu database dulu.
// Antarmuka (tambah/daftar/hapusSemua) sengaja dibuat kecil supaya mudah diganti
// ke MySQL/MongoDB nanti tanpa mengubah controller.
const FILE = process.env.RIWAYAT_FILE || path.join(__dirname, '../../data/riwayat.json');
const MAKS = 500;

// Antrean sederhana supaya tulis-baca tidak saling menimpa.
let antrean = Promise.resolve();
const serial = (fn) => (antrean = antrean.then(fn, fn));

async function baca() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function tulis(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, FILE);
}

function tambah(item) {
  return serial(async () => {
    const data = await baca();
    const baru = { id: crypto.randomUUID(), waktu: new Date().toISOString(), ...item };
    await tulis([baru, ...data].slice(0, MAKS));
    return baru;
  });
}

function daftar(limit = 50) {
  return serial(async () => (await baca()).slice(0, limit));
}

function hapusSemua() {
  return serial(() => tulis([]));
}

module.exports = { tambah, daftar, hapusSemua };
