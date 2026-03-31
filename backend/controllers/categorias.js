const supabase = require('../config/supabase');

// Obtener todas las categorías activas
const getCategorias = async (req, res) => {
  const { data, error } = await supabase
    .from('categorias')
    .select('*')
    .eq('activo', true)
    .order('nombre');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// Crear nueva categoría
const crearCategoria = async (req, res) => {
  const { nombre, icono } = req.body;

  if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

  const { data, error } = await supabase
    .from('categorias')
    .insert([{ nombre, icono }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

module.exports = { getCategorias, crearCategoria };