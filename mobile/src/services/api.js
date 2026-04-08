import axios from 'axios';

const API_URL = process.env.API_URL || 'http://192.168.1.5:3000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// ── Mesas ──────────────────────────────
export const getMesas = () =>
  api.get('/mesas').then(r => r.data);

export const cambiarEstadoMesa = (id, estado) =>
  api.patch(`/mesas/${id}/estado`, { estado }).then(r => r.data);

// ── Productos ──────────────────────────
export const getProductos = () =>
  api.get('/productos').then(r => r.data);

export const getProductosPorCategoria = (categoria_id) =>
  api.get(`/productos/categoria/${categoria_id}`).then(r => r.data);

// ── Categorías ─────────────────────────
export const getCategorias = () =>
  api.get('/categorias').then(r => r.data);

// ── Órdenes ────────────────────────────
export const getOrdenPorMesa = (mesa_id) =>
  api.get(`/ordenes/mesa/${mesa_id}`).then(r => r.data);

export const crearOrden = (mesa_id, mesero_id) =>
  api.post('/ordenes', { mesa_id, mesero_id }).then(r => r.data);

export const agregarItem = (orden_id, producto_id, cantidad, modificadores) =>
  api.post(`/ordenes/${orden_id}/items`, {
    producto_id, cantidad, modificadores
  }).then(r => r.data);

export const eliminarItem = (item_id) =>
  api.delete(`/ordenes/items/${item_id}`).then(r => r.data);

export const enviarACocina = (orden_id) =>
  api.patch(`/ordenes/${orden_id}/enviar`).then(r => r.data);

export const cerrarOrden = (orden_id) =>
  api.patch(`/ordenes/${orden_id}/cerrar`).then(r => r.data);