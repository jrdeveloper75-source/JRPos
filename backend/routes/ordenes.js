const router = require('express').Router();
const {
  getOrdenPorMesa,
  crearOrden,
  agregarItem,
  eliminarItem,
  enviarACocina,
  cerrarOrden
} = require('../controllers/ordenes');

router.get('/mesa/:mesa_id', getOrdenPorMesa);
router.post('/', crearOrden);
router.post('/:orden_id/items', agregarItem);
router.delete('/items/:item_id', eliminarItem);
router.patch('/:orden_id/enviar', enviarACocina);
router.patch('/:orden_id/cerrar', cerrarOrden);

module.exports = router;