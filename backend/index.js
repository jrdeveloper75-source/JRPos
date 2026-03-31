const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/categorias', require('./routes/categorias'));
app.use('/api/productos',  require('./routes/productos'));
app.use('/api/mesas',      require('./routes/mesas'));
app.use('/api/ordenes',    require('./routes/ordenes'));

// Ruta de salud
app.get('/', (req, res) => {
  res.json({ mensaje: '✅ POS Backend funcionando', version: '1.0.0' });
});

app.listen(process.env.PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${process.env.PORT}`);
});