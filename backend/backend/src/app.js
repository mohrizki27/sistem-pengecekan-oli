const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');

const config = require('./config');
const { cekKesehatan } = require('./services/mlClient');
const cekOliRoutes = require('./routes/cekOli.routes');
const riwayatRoutes = require('./routes/riwayat.routes');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

const app = express();

app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  res.json({ status: 'ok', ml: await cekKesehatan() });
});
app.use('/api', cekOliRoutes);
app.use('/api', riwayatRoutes);
app.use('/api', notFound);

// Produksi: sajikan hasil build Vue jika ada (frontend/dist).
// Express 5: wildcard '*' polos tidak lagi valid, jadi pakai middleware tanpa path.
const dist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
