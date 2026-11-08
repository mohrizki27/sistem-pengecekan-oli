const riwayat = require('../services/riwayatStore');

async function daftar(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
  res.json(await riwayat.daftar(limit));
}

async function hapusSemua(req, res) {
  await riwayat.hapusSemua();
  res.status(204).end();
}

module.exports = { daftar, hapusSemua };
