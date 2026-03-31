const supabase = require('../config/supabase');

// Obtener todos los productos (con su categoría)
const getProductos = async (req, res) => {
  const { data, error } = await supabase
    .from('productos')
    .select(`
      *,
      categorias (id, nombre, icono)
    `)
    .eq('disponible', true)
    .order('nombre');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// Obtener productos por categoría
const getProductosPorCategoria = async (req, res) => {
  const { categoria_id } = req.params;

  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('categoria_id', categoria_id)
    .eq('disponible', true);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// Crear producto
const crearProducto = async (req, res) => {
  const { categoria_id, nombre, descripcion, precio, imagen_url } = req.body;

  if (!nombre || !precio) {
    return res.status(400).json({ error: 'Nombre y precio son requeridos' });
  }

  const { data, error } = await supabase
    .from('productos')
    .insert([{ categoria_id, nombre, descripcion, precio, imagen_url }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

// Actualizar producto
const actualizarProducto = async (req, res) => {
  const { id } = req.params;
  const cambios = req.body;

  const { data, error } = await supabase
    .from('productos')
    .update(cambios)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// Desactivar producto (nunca borrar)
const desactivarProducto = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('productos')
    .update({ disponible: false })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ mensaje: 'Producto desactivado', data });
};

module.exports = {
  getProductos,
  getProductosPorCategoria,
  crearProducto,
  actualizarProducto,
  desactivarProducto
};