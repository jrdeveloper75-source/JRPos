const router = require('express').Router();
const { getMesas, cambiarEstadoMesa } = require('../controllers/mesas');

router.get('/', getMesas);
router.patch('/:id/estado', cambiarEstadoMesa);

module.exports = router;