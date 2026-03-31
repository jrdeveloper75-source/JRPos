const router = require('express').Router();
const {
  getProductos,
  getProductosPorCategoria,
  crearProducto,
  actualizarProducto,
  desactivarProducto
} = require('../controllers/productos');

router.get('/', getProductos);
router.get('/categoria/:categoria_id', getProductosPorCategoria);
router.post('/', crearProducto);
router.put('/:id', actualizarProducto);
router.delete('/:id', desactivarProducto);

module.exports = router;