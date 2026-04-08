import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { getMesas, crearOrden } from '../../services/api';

const COLORES_ESTADO = {
  libre:          { fondo: '#22c55e', texto: '#fff' },
  ocupada:        { fondo: '#f97316', texto: '#fff' },
  cuenta_pedida:  { fondo: '#ef4444', texto: '#fff' }
};

const ETIQUETAS_ESTADO = {
  libre:         'Libre',
  ocupada:       'Ocupada',
  cuenta_pedida: 'Cuenta pedida'
};

export default function MesasScreen({ navigation }) {
  const [mesas, setMesas]         = useState([]);
  const [cargando, setCargando]   = useState(true);
  const [refresh, setRefresh]     = useState(false);

  const cargarMesas = useCallback(async () => {
    try {
      const data = await getMesas();
      setMesas(data);
    } catch (e) {
      Alert.alert('Error', 'No se pudieron cargar las mesas');
    } finally {
      setCargando(false);
      setRefresh(false);
    }
  }, []);

  useEffect(() => {
    cargarMesas();
    // Refrescar cada 15 segundos automáticamente
    const intervalo = setInterval(cargarMesas, 15000);
    return () => clearInterval(intervalo);
  }, [cargarMesas]);

  const abrirMesa = async (mesa) => {
    if (mesa.estado === 'libre') {
      Alert.alert(
        `Mesa ${mesa.numero}`,
        '¿Abrir nueva orden para esta mesa?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Abrir mesa',
            onPress: async () => {
              try {
                await crearOrden(mesa.id, null);
                await cargarMesas();
                navigation.navigate('Orden', { mesa });
              } catch (e) {
                Alert.alert('Error', e.message);
              }
            }
          }
        ]
      );
    } else {
      navigation.navigate('Orden', { mesa });
    }
  };

  const renderMesa = ({ item }) => {
    const color = COLORES_ESTADO[item.estado];
    return (
      <TouchableOpacity
        style={[styles.mesa, { backgroundColor: color.fondo }]}
        onPress={() => abrirMesa(item)}
        activeOpacity={0.8}
      >
        <Text style={[styles.mesaNumero, { color: color.texto }]}>
          {item.numero}
        </Text>
        <Text style={[styles.mesaZona, { color: color.texto }]}>
          {item.zona}
        </Text>
        <Text style={[styles.mesaEstado, { color: color.texto }]}>
          {ETIQUETAS_ESTADO[item.estado]}
        </Text>
        {item.ordenes?.length > 0 && (
          <Text style={[styles.mesaTotal, { color: color.texto }]}>
            ${item.ordenes[0].total?.toLocaleString()}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  if (cargando) return (
    <View style={styles.centrado}>
      <ActivityIndicator size="large" color="#f97316" />
    </View>
  );

  return (
    <View style={styles.contenedor}>
      <View style={styles.leyenda}>
        {Object.entries(COLORES_ESTADO).map(([estado, color]) => (
          <View key={estado} style={styles.leyendaItem}>
            <View style={[styles.leyendaCirculo, { backgroundColor: color.fondo }]} />
            <Text style={styles.leyendaTexto}>{ETIQUETAS_ESTADO[estado]}</Text>
          </View>
        ))}
      </View>
      <FlatList
        data={mesas}
        keyExtractor={item => item.id}
        renderItem={renderMesa}
        numColumns={3}
        contentContainerStyle={styles.grid}
        refreshControl={
          <RefreshControl refreshing={refresh} onRefresh={() => {
            setRefresh(true);
            cargarMesas();
          }} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#f8fafc' },
  centrado:   { flex: 1, justifyContent: 'center', alignItems: 'center' },
  leyenda: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  leyendaItem:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leyendaCirculo:{ width: 12, height: 12, borderRadius: 6 },
  leyendaTexto:  { fontSize: 12, color: '#64748b' },
  grid:          { padding: 12, gap: 12 },
  mesa: {
    flex: 1,
    margin: 6,
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  mesaNumero: { fontSize: 28, fontWeight: 'bold' },
  mesaZona:   { fontSize: 10, opacity: 0.85, marginTop: 2 },
  mesaEstado: { fontSize: 11, marginTop: 4, fontWeight: '500' },
  mesaTotal:  { fontSize: 12, fontWeight: 'bold', marginTop: 2 }
});