const multer = require('multer');
const config = require('../config');

// Semua error dikembalikan sebagai { message } agar cocok dengan frontend.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: `Ukuran foto maksimal ${config.maxUploadMb} MB.` });
    }
    return res.status(400).json({ message: 'Upload foto tidak valid.' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid.' });
  }

  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Terjadi kesalahan pada server.' : err.message,
  });
}

function notFound(req, res) {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
}

module.exports = { errorHandler, notFound };
