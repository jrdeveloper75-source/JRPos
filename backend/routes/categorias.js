const router = require('express').Router();
const { getCategorias, crearCategoria } = require('../controllers/categorias');

router.get('/', getCategorias);
router.post('/', crearCategoria);

module.exports = router;