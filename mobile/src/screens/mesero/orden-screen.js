import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, Modal, TextInput
} from 'react-native';
import {
  getCategorias, getProductosPorCategoria,
  getOrdenPorMesa, agregarItem, eliminarItem, enviarACocina, cerrarOrden
} from '../../services/api';

export default function OrdenScreen({ route, navigation }) {
  const { mesa } = route.params;

  const [categorias, setCategorias]     = useState([]);
  const [productos, setProductos]       = useState([]);
  const [orden, setOrden]               = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const [cargando, setCargando]         = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [modificadores, setModificadores] = useState('');

  const cargarDatos = useCallback(async () => {
    try {
      const [cats, ordenActual] = await Promise.all([
        getCategorias(),
        getOrdenPorMesa(mesa.id)
      ]);
      setCategorias(cats);
      setOrden(ordenActual);
      if (cats.length > 0) {
        const primeraCategoria = cats[0];
        setCategoriaActiva(primeraCategoria.id);
        const prods = await getProductosPorCategoria(primeraCategoria.id);
        setProductos(prods);
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudieron cargar los datos');
    } finally {
      setCargando(false);
    }
  }, [mesa.id]);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const cambiarCategoria = async (cat_id) => {
    setCategoriaActiva(cat_id);
    const prods = await getProductosPorCategoria(cat_id);
    setProductos(prods);
  };

  const abrirModal = (producto) => {
    setProductoSeleccionado(producto);
    setModificadores('');
    setModalVisible(true);
  };

  const confirmarAgregarItem = async () => {
    if (!orden) {
      Alert.alert('Error', 'No hay orden activa para esta mesa');
      return;
    }
    try {
      await agregarItem(orden.id, productoSeleccionado.id, 1, modificadores);
      const ordenActualizada = await getOrdenPorMesa(mesa.id);
      setOrden(ordenActualizada);
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Error', 'No se pudo agregar el producto');
    }
  };

  const handleEliminarItem = (item_id) => {
    Alert.alert('Eliminar', '¿Quitar este ítem de la orden?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          await eliminarItem(item_id);
          const ordenActualizada = await getOrdenPorMesa(mesa.id);
          setOrden(ordenActualizada);
        }
      }
    ]);
  };

  const handleEnviarCocina = async () => {
    if (!orden?.orden_items?.length) {
      Alert.alert('Atención', 'Agrega productos antes de enviar');
      return;
    }
    try {
      await enviarACocina(orden.id);
      Alert.alert('✅ Enviado', 'La orden fue enviada a cocina');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'No se pudo enviar la orden');
    }
  };

  const handleCerrarOrden = async () => {
    Alert.alert(
      'Cobrar mesa',
      `Total: $${orden?.total?.toLocaleString() || 0}\n¿Confirmar pago?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cobrar',
          onPress: async () => {
            await cerrarOrden(orden.id);
            Alert.alert('💳 Pagado', 'Mesa liberada correctamente');
            navigation.goBack();
          }
        }
      ]
    );
  };

  if (cargando) return (
    <View style={styles.centrado}>
      <ActivityIndicator size="large" color="#f97316" />
    </View>
  );

  return (
    <View style={styles.contenedor}>
      {/* Categorías */}
      <FlatList
        horizontal
        data={categorias}
        keyExtractor={c => c.id}
        showsHorizontalScrollIndicator={false}
        style={styles.categoriasList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoriaBtn,
              categoriaActiva === item.id && styles.categoriaBtnActivo
            ]}
            onPress={() => cambiarCategoria(item.id)}
          >
            <Text style={styles.categoriaIcono}>{item.icono}</Text>
            <Text style={[
              styles.categoriaTexto,
              categoriaActiva === item.id && styles.categoriaTextoActivo
            ]}>
              {item.nombre}
            </Text>
          </TouchableOpacity>
        )}
      />

      <View style={styles.cuerpo}>
        {/* Lista de productos */}
        <FlatList
          data={productos}
          keyExtractor={p => p.id}
          style={styles.productosList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.productoItem}
              onPress={() => abrirModal(item)}
            >
              <View style={styles.productoInfo}>
                <Text style={styles.productoNombre}>{item.nombre}</Text>
                {item.descripcion && (
                  <Text style={styles.productoDesc}>{item.descripcion}</Text>
                )}
              </View>
              <Text style={styles.productoPrecio}>
                ${item.precio?.toLocaleString()}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Resumen de la orden */}
        <View style={styles.ordenPanel}>
          <Text style={styles.ordenTitulo}>Mesa {mesa.numero}</Text>
          <FlatList
            data={orden?.orden_items || []}
            keyExtractor={i => i.id}
            style={styles.itemsList}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Sin productos aún</Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.ordenItem}
                onLongPress={() => handleEliminarItem(item.id)}
              >
                <Text style={styles.ordenItemNombre}>
                  {item.cantidad}x {item.productos?.nombre}
                </Text>
                {item.modificadores && (
                  <Text style={styles.ordenItemMod}>{item.modificadores}</Text>
                )}
                <Text style={styles.ordenItemPrecio}>
                  ${(item.cantidad * item.precio_unitario).toLocaleString()}
                </Text>
              </TouchableOpacity>
            )}
          />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValor}>
              ${orden?.total?.toLocaleString() || 0}
            </Text>
          </View>
          <View style={styles.botonesOrden}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCocina]}
              onPress={handleEnviarCocina}
            >
              <Text style={styles.btnTexto}>🍳 Enviar a cocina</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnCobrar]}
              onPress={handleCerrarOrden}
            >
              <Text style={styles.btnTexto}>💳 Cobrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Modal de modificadores */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>{productoSeleccionado?.nombre}</Text>
            <Text style={styles.modalPrecio}>
              ${productoSeleccionado?.precio?.toLocaleString()}
            </Text>
            <TextInput
              style={styles.modificadorInput}
              placeholder="Modificadores (ej: sin cebolla, extra queso)"
              value={modificadores}
              onChangeText={setModificadores}
            />
            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={[styles.btn, styles.btnCancelar]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnAgregar]}
                onPress={confirmarAgregarItem}
              >
                <Text style={styles.btnTexto}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor:   { flex: 1, backgroundColor: '#f8fafc' },
  centrado:     { flex: 1, justifyContent: 'center', alignItems: 'center' },
  categoriasList: { maxHeight: 80, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  categoriaBtn: { paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center' },
  categoriaBtnActivo: { borderBottomWidth: 3, borderBottomColor: '#f97316' },
  categoriaIcono: { fontSize: 20 },
  categoriaTexto: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  categoriaTextoActivo: { color: '#f97316', fontWeight: '600' },
  cuerpo:       { flex: 1, flexDirection: 'row' },
  productosList:{ flex: 1, padding: 8 },
  productoItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', padding: 14, marginBottom: 6,
    borderRadius: 12, elevation: 1
  },
  productoInfo: { flex: 1, marginRight: 8 },
  productoNombre: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
  productoDesc:   { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  productoPrecio: { fontSize: 15, fontWeight: 'bold', color: '#f97316' },
  ordenPanel: {
    width: 200, backgroundColor: '#fff',
    borderLeftWidth: 1, borderLeftColor: '#e2e8f0', padding: 12
  },
  ordenTitulo:  { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 8 },
  itemsList:    { flex: 1 },
  emptyText:    { color: '#94a3b8', fontSize: 13, textAlign: 'center', marginTop: 20 },
  ordenItem: {
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f1f5f9'
  },
  ordenItemNombre: { fontSize: 13, color: '#1e293b', fontWeight: '500' },
  ordenItemMod:    { fontSize: 11, color: '#94a3b8', fontStyle: 'italic' },
  ordenItemPrecio: { fontSize: 13, color: '#f97316', fontWeight: '600' },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 10, borderTopWidth: 2, borderTopColor: '#e2e8f0', marginTop: 4
  },
  totalLabel: { fontSize: 15, fontWeight: 'bold', color: '#1e293b' },
  totalValor: { fontSize: 15, fontWeight: 'bold', color: '#f97316' },
  botonesOrden: { gap: 8, marginTop: 8 },
  btn: { borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  btnCocina:   { backgroundColor: '#f97316' },
  btnCobrar:   { backgroundColor: '#22c55e' },
  btnCancelar: { backgroundColor: '#94a3b8', flex: 1, marginRight: 4 },
  btnAgregar:  { backgroundColor: '#f97316', flex: 1, marginLeft: 4 },
  btnTexto:    { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  modalContenido: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 24
  },
  modalTitulo:      { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  modalPrecio:      { fontSize: 18, color: '#f97316', fontWeight: '600', marginVertical: 8 },
  modificadorInput: {
    borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10,
    padding: 12, marginVertical: 12, fontSize: 14
  },
  modalBotones: { flexDirection: 'row', marginTop: 8 }
});