const multer = require('multer');
const config = require('../config');
const HttpError = require('../services/httpError');

// Foto disimpan di memori saja dan langsung diteruskan ke ML service; tidak ditulis ke disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new HttpError(400, 'File harus berupa gambar (JPG/PNG/WebP).'));
    }
    cb(null, true);
  },
});

module.exports = upload;
