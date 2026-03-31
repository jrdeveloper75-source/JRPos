const supabase = require('../config/supabase');

// Obtener todas las mesas con su orden activa
const getMesas = async (req, res) => {
  const { data, error } = await supabase
    .from('mesas')
    .select(`
      *,
      ordenes (id, estado, total, creado_en)
    `)
    .eq('ordenes.estado', 'abierta')
    .order('numero');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// Cambiar estado de una mesa
const cambiarEstadoMesa = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  const estadosValidos = ['libre', 'ocupada', 'cuenta_pedida'];
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado no válido' });
  }

  const { data, error } = await supabase
    .from('mesas')
    .update({ estado })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

module.exports = { getMesas, cambiarEstadoMesa };