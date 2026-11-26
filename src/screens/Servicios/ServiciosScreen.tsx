import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  FlatList,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAlerta } from '../../components/Alerta';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { TabParamList } from '../../navigation/types';
import { colors } from '../../styles/colors';
import { globalStyles } from '../../styles/globalStyles';
import {
  obtenerServicios,
  insertarServicio,
  eliminarServicio,
  type Servicio,
} from '../../storage/servicios';

// Servicios es un tab oculto: se ve la barra de abajo, pero no tiene botón en ella
type Props = BottomTabScreenProps<TabParamList, 'Servicios'>;

export default function ServiciosScreen({ navigation }: Props) {
  const { mostrarAlerta, confirmar } = useAlerta();
  const [modalVisible, setModalVisible] = useState(false);
  const [formulario, setFormulario] = useState({
    servicio: '',
    precio_base: '',
    });
  const [error, setError] = useState('');
  const [listadoServicios, setListadoServicios] = useState<Servicio[]>([]);

  const abrirModal = () => setModalVisible(true);

  // Cierra el modal y limpia el formulario
  const cerrarModal = () => {
    setFormulario({
        servicio: '',
        precio_base: '',
    })
    setError('');
    setModalVisible(false);
  };

  // Lee los servicios de la base de datos y los guarda en el estado.
  // Se llama "cargarServicios" para no chocar con "obtenerServicios" importado de storage.
  const cargarServicios = async () => {
    try {
      const servicios = await obtenerServicios();
      setListadoServicios(servicios);
    } catch (error) {
      console.error('Error al obtener los servicios:', error);
    }
  };

  // Carga la lista una vez, cuando se abre la pantalla.
  // "activo" evita actualizar el estado si la pantalla ya se desmontó.
  useEffect(() => {
    cargarServicios()
  }, []);

  const guardarServicio = async () => {
    if (!formulario.servicio){
      setError('Por favor, complete todos los campos.');
      return;
    }
    // Se acepta coma o punto como separador decimal.
    const precioBase = Number(formulario.precio_base.replace(',', '.'));
    if (!(precioBase > 0)) {
      setError('El precio base debe ser mayor a 0.');
      return;
    }

    try {
      await insertarServicio({
        id: 0, // El ID se asignará automáticamente en la base de datos
        nombre: formulario.servicio.trim(),
        precio_base: precioBase,
      });
      // Vuelve a leer la lista para tener el id real que generó SQLite
      await cargarServicios();
      cerrarModal();
      mostrarAlerta({ tipo: 'exito', titulo: '¡Servicio guardado!', mensaje: 'El servicio ya está disponible en el catálogo.' });
    } catch (err) {
      console.error('Error al guardar el servicio:', err);
      setError('Ocurrió un error al guardar el servicio.');
    }
  };

  // Pregunta antes de borrar, para evitar eliminar por accidente
  const confirmarEliminar = (item: Servicio) => {
    confirmar({
      titulo: 'Eliminar servicio',
      mensaje: `¿Seguro que quieres eliminar "${item.nombre}"? Esta acción no se puede deshacer.`,
      onConfirmar: async () => {
        try {
          await eliminarServicio(item.id);
          await cargarServicios();
        } catch (err) {
          console.error('Error al eliminar el servicio:', err);
          mostrarAlerta({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo eliminar el servicio.' });
        }
      },
    });
  };

  return (
    <SafeAreaView style={globalStyles.pantalla} edges={['top']}>
      <View style={globalStyles.encabezado}>
        {/* Botón para volver a la pantalla anterior (también sirve el "atrás" de Android) */}
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          style={({ pressed }) => [globalStyles.botonVolver, pressed && globalStyles.presionado]}
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.texto} />
        </Pressable>
        <Text style={globalStyles.titulo}>Servicios</Text>
        <Text style={globalStyles.textoSecundario}>Gestiona los servicios disponibles</Text>
      </View>

      {/* Contenido: lista de servicios */}
      {listadoServicios.length > 0 ? (
          <FlatList
            data={listadoServicios}
            contentContainerStyle={globalStyles.lista}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={globalStyles.itemServicio}>
                {/* Ícono en un círculo de color */}
                <View style={globalStyles.itemIcono}>
                  <MaterialCommunityIcons name="car-wash" size={24} color={colors.secundario} />
                </View>

                {/* Nombre y precio */}
                <View style={globalStyles.itemInfo}>
                  <Text style={globalStyles.itemNombre} numberOfLines={1}>
                    {item.nombre}
                  </Text>
                  <Text style={globalStyles.itemPrecio}>
                    ${(item.precio_base ?? 0).toFixed(2)}
                  </Text>
                </View>

                {/* Botón eliminar */}
                <Pressable
                  style={({ pressed }) => [globalStyles.botonEliminar, pressed && globalStyles.presionado]}
                  onPress={() => confirmarEliminar(item)}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.error} />
                </Pressable>
              </View>
            )}
          />
      ) : (
        <View style={globalStyles.contenido}>
          <Text style={globalStyles.textoVacio}>Aún no hay servicios registrados hoy.</Text>
        </View>
      )}

      {/* Botón flotante para agregar servicio */}
      <Pressable
        style={({ pressed }) => [globalStyles.fab, pressed && globalStyles.presionado]}
        onPress={abrirModal}
      >
        <MaterialCommunityIcons name="plus" size={20} color={colors.textoClaro} />
        <Text style={globalStyles.fabTexto}>Servicio</Text>
      </Pressable>

      {/* Modal centrado encima de la pantalla */}
      <Modal
        visible={modalVisible}
        transparent // deja ver la pantalla de atrás (oscurecida por modalFondo)
        animationType="fade" // aparece suave en el centro, no como pantalla nueva
        statusBarTranslucent // en Android el fondo oscuro cubre también la barra de estado
        onRequestClose={cerrarModal} // botón "atrás" de Android
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Tocar el fondo oscuro cierra el modal */}
          <Pressable style={globalStyles.modalFondo} onPress={cerrarModal}>
            {/* Este Pressable vacío evita que tocar la tarjeta cierre el modal */}
            <Pressable style={globalStyles.modalTarjeta} onPress={() => {}}>
              <View style={globalStyles.modalEncabezado}>
                <Text style={globalStyles.modalTitulo}>Nuevo servicio</Text>
                <Pressable onPress={cerrarModal} hitSlop={10}>
                  <MaterialCommunityIcons name="close" size={22} color={colors.textoSecundario} />
                </Pressable>
              </View>

              <Text style={globalStyles.label}>Servicio</Text>
              <TextInput
                style={globalStyles.input}
                value={formulario.servicio}
                onChangeText={(text) => setFormulario({ ...formulario, servicio: text })}
                placeholder="Nombre del servicio"
                placeholderTextColor={colors.textoSecundario}
                autoCapitalize="sentences"
              />

              <Text style={globalStyles.label}>Precio base</Text>
              <TextInput
                style={globalStyles.input}
                value={formulario.precio_base}
                onChangeText={(text) => setFormulario({ ...formulario, precio_base: text })}
                placeholder="0.00"
                placeholderTextColor={colors.textoSecundario}
                keyboardType="decimal-pad"
              />

              {error ? <Text style={globalStyles.error}>{error}</Text> : null}

              <View style={globalStyles.modalBotones}>
                <Pressable
                  style={({ pressed }) => [globalStyles.botonSecundario, pressed && globalStyles.presionado]}
                  onPress={cerrarModal}
                >
                  <Text style={globalStyles.textoBotonSecundario}>Cancelar</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [globalStyles.boton, pressed && globalStyles.presionado]}
                  onPress={guardarServicio}
                >
                  <Text style={globalStyles.textoBoton}>Guardar</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}