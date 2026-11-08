const { Router } = require('express');
const upload = require('../middlewares/upload');
const { cekOli } = require('../controllers/cekOli.controller');

const router = Router();

// POST /api/cek-oli  (multipart: foto, level, km)
router.post('/cek-oli', upload.single('foto'), cekOli);

module.exports = router;
