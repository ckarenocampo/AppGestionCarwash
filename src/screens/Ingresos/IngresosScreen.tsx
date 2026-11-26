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
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { TabParamList } from '../../navigation/types';
import { globalStyles } from '../../styles/globalStyles';
import { colors } from '../../styles/colors';
import { 
  eliminarIngreso, 
  obtenerIngresos, 
  insertarIngreso, 
  Ingreso
} from '../../storage/ingresos';
import {
  obtenerServicios,
  Servicio
} from '../../storage/servicios';
import { PaperProvider, SegmentedButtons } from 'react-native-paper';
import Select from '../../components/Select';
import { useAlerta } from '../../components/Alerta';
type Props = BottomTabScreenProps<TabParamList, 'Ingresos'>;

type Periodo = 'hoy' | 'semana' | 'mes';

const opcionesPeriodo: { value: Periodo; label: string; icon: string }[] = [
  { value: 'hoy', label: 'Hoy', icon: 'calendar-today' },
  { value: 'semana', label: 'Semana', icon: 'calendar-week' },
  { value: 'mes', label: 'Mes', icon: 'calendar-month' },
];

export default function IngresosScreen(_props: Props) {
  const [modalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState('');
  const [periodoFiltro, setPeriodoFiltro] = useState<Periodo>('hoy');
  const { mostrarAlerta, confirmar } = useAlerta();
  const [listadoIngresos, setListadoIngresos] = useState<Ingreso[]>([]);
  const [listadoServicios, setListadoServicios] = useState<Servicio[]>([]);
  const [formulario, setFormulario] = useState({
    servicio_id: 0,
    servicio_nombre: '',
    precio_base: 0,
    precio: '', // texto, para poder dejarlo vacío o escribir decimales
    comentario: '',
  });
  
  const abrirModal = () => {
    cargarServicios();
    setModalVisible(true);
  };

  const cerrarModal = () => {
    setFormulario({
      servicio_id: 0,
      servicio_nombre: '',
      precio_base: 0,
      precio: '',
      comentario: '',
    });
    setError('');
    setModalVisible(false);
  };
  
  const cargarIngresos = async () => {
    try {
      const ingresos = await obtenerIngresos();
      setListadoIngresos(ingresos);
    } catch (error) {
      console.error('Error al obtener los ingresos:', error);
    }
  };
  
  const cargarServicios = async () => {
    try {
      const servicios = await obtenerServicios();
      setListadoServicios(servicios);
    } catch (error) {
      console.error('Error al obtener los servicios:', error);
    }
  };

  useEffect(() => {
    cargarIngresos();
    cargarServicios();
  }, []);

  const guardarIngreso = async () => {
    if (formulario.servicio_id === 0) {
      setError('Debes seleccionar un servicio.');
      return;
    }
    // Se acepta coma o punto como separador decimal.
    const precio = Number(formulario.precio.replace(',', '.'));
    if (!(precio > 0)) {
      setError('El precio debe ser mayor a cero.');
      return;
    }

    try {
      await insertarIngreso({
        id: 0, // El ID se asignará automáticamente en la base de datos
        servicio_id: formulario.servicio_id,
        servicio_nombre: formulario.servicio_nombre,
        precio_base: formulario.precio_base,
        precio,
        comentario: formulario.comentario,
        fecha: new Date().toISOString(),
      });
      await cargarIngresos();
      cerrarModal();
      mostrarAlerta({ tipo: 'exito', titulo: '¡Ingreso guardado!', mensaje: 'El ingreso se registró correctamente.' });
    } catch (err) {
      console.error('Error al guardar el ingreso:', err);
      setError('Ocurrió un error al guardar el servicio.');
    }
  };

  const confirmarEliminar = (item: Ingreso) => {
    confirmar({
      titulo: 'Eliminar registro',
      mensaje: `¿Seguro que quieres eliminar "${item.servicio_nombre}"? Esta acción no se puede deshacer.`,
      onConfirmar: async () => {
        try {
          await eliminarIngreso(item.id);
          await cargarIngresos();
        } catch (err) {
          console.error('Error al eliminar el ingreso:', err);
          mostrarAlerta({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo eliminar el ingreso.' });
        }
      },
    });
  };

  //Calcula fecha inicio del periodo del filtro
  const inicioPeriodo = (p: Periodo): Date => {
    const hoy = new Date()
    hoy.setHours(0,0,0,0);

    if (p==='semana'){
      const dia = hoy.getDay(); // getDay = día de la semana (getDate es el día del mes)
      const diaDesdeLunes = (dia + 6) % 7;
      hoy.setDate(hoy.getDate() - diaDesdeLunes);
    }

    if (p==='mes'){
      hoy.setDate(1)
    }
    return hoy;
  }

  const FechaInicio = inicioPeriodo(periodoFiltro);
  const datosFiltrados = listadoIngresos.filter((i) => new Date(i.fecha) >= FechaInicio)
  const total = datosFiltrados.reduce((suma,i)=> suma + i.precio,0);
  
  return (
    <SafeAreaView style={globalStyles.pantalla} edges={['top']}>
      <View style={globalStyles.encabezado}>
        {/* <Text style={globalStyles.fecha}>{fechaDeHoy()}</Text> */}
        <Text style={globalStyles.titulo}>Ingresos</Text>
        <Text style={globalStyles.textoSecundario}>Gestión de ingresos registrados</Text>

        {/* Tabs de filtro: riel gris con el botón activo blanco y elevado */}
        <View style={globalStyles.segmentoContenedor}>
          <SegmentedButtons
            value={periodoFiltro}
            onValueChange={setPeriodoFiltro}
            density="small"
            style={globalStyles.segmentoGrupo}
            theme={{
              colors: {
                secondaryContainer: colors.textoClaro, // fondo del activo
                outline: 'transparent',                // sin bordes entre botones
              },
            }}
            buttons={opcionesPeriodo.map((op) => {
              const activo = periodoFiltro === op.value;
              return {
                ...op,
                checkedColor: colors.primario,       // texto e ícono del activo
                uncheckedColor: colors.textoSecundario,
                style: activo ? globalStyles.segmentoBotonActivo : globalStyles.segmentoBoton,
                labelStyle: activo ? globalStyles.segmentoTextoActivo : globalStyles.segmentoTexto,
              };
            })}
          />
        </View>
        {/* Total de ingresos periodo  */}
        <Text style={[globalStyles.itemPrecioIngreso, { marginTop:12, fontSize:22 }]}>
          +${total.toFixed(2)}
        </Text>
        <Text style={globalStyles.itemFecha}>
          Total: {datosFiltrados.length} ingreso(s) en este periodo
        </Text>
      </View>

      {/* Contenido: lista de ingresos */}
      {listadoIngresos.length > 0 ? (
          <FlatList
            data={datosFiltrados}
            contentContainerStyle={globalStyles.lista}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              // itemServicio = diseño base de la tarjeta; itemIngreso = franja verde a la izquierda
              <View style={[globalStyles.itemServicio, globalStyles.itemIngreso]}>
                {/* Ícono de entrada de dinero en círculo verde clarito */}
                <View style={[globalStyles.itemIcono, globalStyles.itemIconoIngreso]}>
                  <MaterialCommunityIcons name="cash-plus" size={24} color={colors.exito} />
                </View>

                {/* Servicio, fecha y comentario */}
                <View style={globalStyles.itemInfo}>
                  <Text style={globalStyles.itemNombre} numberOfLines={1}>
                    {item.servicio_nombre}
                  </Text>
                  <Text style={globalStyles.itemFecha} numberOfLines={1}>
                    {new Date(item.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                    {item.comentario ? `  ·  ${item.comentario}` : ''}
                  </Text>
                </View>

                {/* Monto en verde y con signo positivo */}
                <Text style={globalStyles.itemPrecioIngreso}>
                  +${(item.precio ?? 0).toFixed(2)}
                </Text>

                {/* Botón eliminar (gris, para no confundirlo con el monto) */}
                <Pressable
                  style={({ pressed }) => [globalStyles.botonEliminarNeutro, pressed && globalStyles.presionado]}
                  onPress={() => confirmarEliminar(item)}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={colors.textoSecundario} />
                </Pressable>
              </View>
            )}
          />
      ) : (
        <View style={globalStyles.contenido}>
          <Text style={globalStyles.textoVacio}>Aún no hay ingresos registrados hoy.</Text>
        </View>
      )}

      {/* Botón flotante para agregar ingreso */}
      <Pressable
        style={({ pressed }) => [globalStyles.fab, pressed && globalStyles.presionado]}
        onPress={abrirModal}
      >
        <MaterialCommunityIcons name="plus" size={20} color={colors.textoClaro} />
      </Pressable>

      {/* Modal agregar ingreso */}
      <Modal
        visible={modalVisible}
        transparent 
        animationType="fade" 
        statusBarTranslucent 
        onRequestClose={cerrarModal}
      >
        <PaperProvider>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <Pressable style={globalStyles.modalFondo} onPress={cerrarModal}>
              <Pressable style={globalStyles.modalTarjeta} onPress={() => {}}>
                <View style={globalStyles.modalEncabezado}>
                  <Text style={globalStyles.modalTitulo}>Nuevo ingreso</Text>
                  <Pressable onPress={cerrarModal} hitSlop={10}>
                    <MaterialCommunityIcons name="close" size={22} color={colors.textoSecundario} />
                  </Pressable>
                </View>

                <Text style={globalStyles.label}>Servicio</Text>
                <Select
                  label="Servicio"
                  options={listadoServicios}
                  selected={listadoServicios.find(s => s.id === formulario.servicio_id) || null}
                  onSelected={(servicio) => {
                    setFormulario({
                      ...formulario,
                      servicio_id: servicio.id,
                      servicio_nombre: servicio.nombre,
                      precio_base: servicio.precio_base,
                      precio: servicio.precio_base.toString(), // por defecto el precio base
                    });
                  }}
                  getLabel={(servicio) => servicio.nombre}
                  getKey={(servicio) => servicio.id.toString()}
                  placeholder="Selecciona un servicio"
                  textoVacio="No hay servicios disponibles"
                />

                <Text style={globalStyles.label}>Precio</Text>
                <TextInput
                  style={globalStyles.input}
                  value={formulario.precio}
                  onChangeText={(text) => setFormulario({ ...formulario, precio: text })}
                  placeholder="0.00"
                  placeholderTextColor={colors.textoSecundario}
                  keyboardType="decimal-pad"
                />

                <Text style={globalStyles.label}>Comentario</Text>
                <TextInput
                  style={globalStyles.textarea}
                  value={formulario.comentario}
                  onChangeText={(text) => setFormulario({ ...formulario, comentario: text })}
                  placeholder="Comentarios (opcional)"
                  placeholderTextColor={colors.textoSecundario}
                  multiline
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
                    onPress={guardarIngreso}
                  >
                    <Text style={globalStyles.textoBoton}>Guardar</Text>
                  </Pressable>
                </View>
              </Pressable>
            </Pressable>
          </KeyboardAvoidingView>
        </PaperProvider>
      </Modal>
    </SafeAreaView>
  );
}
