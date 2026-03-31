const supabase = require('../config/supabase');

// Obtener orden activa de una mesa
const getOrdenPorMesa = async (req, res) => {
  const { mesa_id } = req.params;

  const { data, error } = await supabase
    .from('ordenes')
    .select(`
      *,
      mesas (numero, zona),
      orden_items (
        *,
        productos (nombre, precio)
      )
    `)
    .eq('mesa_id', mesa_id)
    .eq('estado', 'abierta')
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 = no encontrado
    return res.status(500).json({ error: error.message });
  }

  res.json(data || null);
};

// Crear nueva orden para una mesa
const crearOrden = async (req, res) => {
  const { mesa_id, mesero_id } = req.body;

  // Verificar que la mesa no tenga orden abierta
  const { data: ordenExistente } = await supabase
    .from('ordenes')
    .select('id')
    .eq('mesa_id', mesa_id)
    .eq('estado', 'abierta')
    .single();

  if (ordenExistente) {
    return res.status(400).json({ error: 'Esta mesa ya tiene una orden abierta' });
  }

  // Crear la orden
  const { data: orden, error: errorOrden } = await supabase
    .from('ordenes')
    .insert([{ mesa_id, mesero_id }])
    .select()
    .single();

  if (errorOrden) return res.status(500).json({ error: errorOrden.message });

  // Marcar mesa como ocupada
  await supabase
    .from('mesas')
    .update({ estado: 'ocupada' })
    .eq('id', mesa_id);

  res.status(201).json(orden);
};

// Agregar ítem a una orden
const agregarItem = async (req, res) => {
  const { orden_id } = req.params;
  const { producto_id, cantidad, modificadores } = req.body;

  // Obtener precio actual del producto
  const { data: producto, error: errorProducto } = await supabase
    .from('productos')
    .select('precio, nombre, disponible')
    .eq('id', producto_id)
    .single();

  if (errorProducto || !producto) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }

  if (!producto.disponible) {
    return res.status(400).json({ error: 'Producto no disponible' });
  }

  // Insertar ítem
  const { data: item, error } = await supabase
    .from('orden_items')
    .insert([{
      orden_id,
      producto_id,
      cantidad,
      precio_unitario: producto.precio,
      modificadores: modificadores || null
    }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Recalcular total de la orden
  await recalcularTotal(orden_id);

  res.status(201).json(item);
};

// Eliminar ítem de una orden
const eliminarItem = async (req, res) => {
  const { item_id } = req.params;

  const { data: item, error: errorBuscar } = await supabase
    .from('orden_items')
    .select('orden_id')
    .eq('id', item_id)
    .single();

  if (errorBuscar) return res.status(404).json({ error: 'Ítem no encontrado' });

  const { error } = await supabase
    .from('orden_items')
    .delete()
    .eq('id', item_id);

  if (error) return res.status(500).json({ error: error.message });

  await recalcularTotal(item.orden_id);
  res.json({ mensaje: 'Ítem eliminado' });
};

// Enviar orden a cocina
const enviarACocina = async (req, res) => {
  const { orden_id } = req.params;

  const { data, error } = await supabase
    .from('ordenes')
    .update({ estado: 'enviada' })
    .eq('id', orden_id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Marcar todos los ítems como en preparación
  await supabase
    .from('orden_items')
    .update({ estado: 'en_preparacion' })
    .eq('orden_id', orden_id)
    .eq('estado', 'pendiente');

  res.json({ mensaje: '✅ Orden enviada a cocina', data });
};

// Cerrar orden (cobrar)
const cerrarOrden = async (req, res) => {
  const { orden_id } = req.params;

  const { data: orden, error } = await supabase
    .from('ordenes')
    .update({ estado: 'pagada', cerrado_en: new Date() })
    .eq('id', orden_id)
    .select('mesa_id, total')
    .single();

  if (error) return res.status(500).json({ error: error.message });

  // Liberar la mesa
  await supabase
    .from('mesas')
    .update({ estado: 'libre' })
    .eq('id', orden.mesa_id);

  res.json({ mensaje: '💳 Orden cerrada y mesa liberada', total: orden.total });
};

// ── Función auxiliar: recalcular total ──
const recalcularTotal = async (orden_id) => {
  const { data: items } = await supabase
    .from('orden_items')
    .select('cantidad, precio_unitario')
    .eq('orden_id', orden_id);

  const total = items.reduce((sum, item) => {
    return sum + (item.cantidad * item.precio_unitario);
  }, 0);

  await supabase
    .from('ordenes')
    .update({ total })
    .eq('id', orden_id);
};

module.exports = {
  getOrdenPorMesa,
  crearOrden,
  agregarItem,
  eliminarItem,
  enviarACocina,
  cerrarOrden
};