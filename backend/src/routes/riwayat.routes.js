const { Router } = require('express');
const { daftar, hapusSemua } = require('../controllers/riwayat.controller');

const router = Router();

router.get('/riwayat', daftar);
router.delete('/riwayat', hapusSemua);

module.exports = router;
