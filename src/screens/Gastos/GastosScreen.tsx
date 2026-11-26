import { FlatList, Text, View, Pressable, TextInput } from 'react-native';
import { useAlerta } from '../../components/Alerta';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { TabParamList } from '../../navigation/types';
import { globalStyles } from '../../styles/globalStyles';
import { useEffect, useState } from 'react';
import { colors } from '../../styles/colors';
import { obtenerGastos, eliminarGasto, insertarGasto, Gasto } from '../../storage/gastos';
import { Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { PaperProvider, SegmentedButtons } from 'react-native-paper';

type Props = BottomTabScreenProps<TabParamList, 'Gastos'>;

type Periodo = 'hoy' | 'semana' | 'mes';

const opcionesPeriodo: { value: Periodo; label: string; icon: string }[] = [
  { value: 'hoy', label: 'Hoy', icon: 'calendar-today' },
  { value: 'semana', label: 'Semana', icon: 'calendar-week' },
  { value: 'mes', label: 'Mes', icon: 'calendar-month' },
];

export default function GastosScreen(_props: Props) {
  const { mostrarAlerta, confirmar } = useAlerta();
  const [modalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState('');
  const [listadoGastos, setListadoGastos] = useState<Gasto[]>([]);
  const [formulario, setFormulario] = useState({
    concepto: '',
    precio: '',
  });
  const [periodoFiltro, setPeriodoFiltro] = useState<Periodo>('hoy');
  const abrirModal = () => setModalVisible(true);

  // Cierra el modal y limpia el formulario
  const cerrarModal = () => {
    setFormulario({
      concepto: '',
      precio: '',
    });
    setError('');
    setModalVisible(false);
  };

  const cargarGastos = async () => {
    try {
      const gastos = await obtenerGastos();
      setListadoGastos(gastos);
    } catch (error) {
      console.error('Error al obtener los gastos:', error);
    }
  };

  useEffect(() => {
    cargarGastos();
  }, []);

  const guardarGasto = async () => {
    // El precio se escribe como texto; se convierte a número solo al guardar.
    // Se acepta coma o punto como separador decimal.
    const precio = Number(formulario.precio.replace(',', '.'));
    if (!formulario.concepto.trim() || !(precio > 0)) {
      setError('Por favor, completa todos los campos correctamente.');
      return;
    }

    try {
      await insertarGasto({
        id: 0, // El ID se asignará automáticamente en la base de datos
        concepto: formulario.concepto.trim(),
        precio,
        fecha: new Date().toISOString(), // fecha y hora del momento de guardar
      });
      // Vuelve a leer la lista para tener el id real que generó SQLite
      await cargarGastos();
      cerrarModal();
      mostrarAlerta({ tipo: 'exito', titulo: '¡Gasto guardado!', mensaje: 'El gasto se registró correctamente.' });
    } catch (err) {
      console.error('Error al guardar el gasto:', err);
      setError('Ocurrió un error al guardar el gasto.');
    }
  };

  // Pregunta antes de borrar, para evitar eliminar por accidente
  const confirmarEliminar = (item: Gasto) => {
    confirmar({
      titulo: 'Eliminar gasto',
      mensaje: `¿Seguro que quieres eliminar "${item.concepto}"? Esta acción no se puede deshacer.`,
      onConfirmar: async () => {
        try {
          await eliminarGasto(item.id);
          await cargarGastos();
        } catch (err) {
          console.error('Error al eliminar el gasto:', err);
          mostrarAlerta({ tipo: 'error', titulo: 'Error', mensaje: 'No se pudo eliminar el gasto.' });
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
  const datosFiltrados = listadoGastos.filter((i) => new Date(i.fecha) >= FechaInicio)
  const total = datosFiltrados.reduce((suma,i)=> suma + i.precio,0);

  return (
    <SafeAreaView style={globalStyles.pantalla} edges={['top']}>
      <View style={globalStyles.encabezado}>
        <Text style={globalStyles.titulo}>Gastos</Text>
        <Text style={globalStyles.textoSecundario}>Gestión de gastos registrados</Text>
      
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
        <Text style={[globalStyles.itemPrecioGasto, { marginTop:12, fontSize:22 }]}>
          -${total.toFixed(2)}
        </Text>
        <Text style={globalStyles.itemFecha}>
          Total: {datosFiltrados.length} ingreso(s) en este periodo
        </Text>
      </View>
     
     {listadoGastos.length > 0 ? (
        <FlatList
            data={datosFiltrados}
            contentContainerStyle={globalStyles.lista}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              // itemServicio = diseño base de la tarjeta; itemGasto = franja roja a la izquierda
              <View style={[globalStyles.itemServicio, globalStyles.itemGasto]}>
                {/* Ícono de salida de dinero en círculo rojo clarito */}
                <View style={[globalStyles.itemIcono, globalStyles.itemIconoGasto]}>
                  <MaterialCommunityIcons name="cash-minus" size={24} color={colors.error} />
                </View>

                {/* Concepto, fecha y monto */}
                <View style={globalStyles.itemInfo}>
                  <Text style={globalStyles.itemNombre} numberOfLines={1}>
                    {item.concepto}
                  </Text>
                  <Text style={globalStyles.itemFecha}>
                    {new Date(item.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>

                {/* Monto en rojo y con signo negativo */}
                <Text style={globalStyles.itemPrecioGasto}>
                  -${(item.precio ?? 0).toFixed(2)}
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
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={globalStyles.texto}>No hay gastos registrados.</Text>
        </View>
      )}

      {/* Botón flotante para agregar servicio */}
      <Pressable
        style={({ pressed }) => [globalStyles.fab, pressed && globalStyles.presionado]}
        onPress={abrirModal}
      >
        <MaterialCommunityIcons name="plus" size={20} color={colors.textoClaro} />
      </Pressable>

      {/* Modal centrado encima de la pantalla */}
      <Modal
        visible={modalVisible}
        transparent // deja ver la pantalla de atrás (oscurecida por modalFondo)
        animationType="fade" // aparece suave en el centro, no como pantalla nueva
        statusBarTranslucent // en Android el fondo oscuro cubre también la barra de estado
        onRequestClose={cerrarModal} // botón "atrás" de Android
      >
        <PaperProvider>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            {/* Tocar el fondo oscuro cierra el modal */}
            <Pressable style={globalStyles.modalFondo} onPress={cerrarModal}>
              {/* Este Pressable vacío evita que tocar la tarjeta cierre el modal */}
              <Pressable style={globalStyles.modalTarjeta} onPress={() => {}}>
                <View style={globalStyles.modalEncabezado}>
                  <Text style={globalStyles.modalTitulo}>Nuevo gasto</Text>
                  <Pressable onPress={cerrarModal} hitSlop={10}>
                    <MaterialCommunityIcons name="close" size={22} color={colors.textoSecundario} />
                  </Pressable>
                </View>

                <Text style={globalStyles.label}>Concepto</Text>
                <TextInput
                  style={globalStyles.input}
                  value={formulario.concepto}
                  onChangeText={(text) => setFormulario({ ...formulario, concepto: text })}
                  placeholder="Nombre del gasto"
                  placeholderTextColor={colors.textoSecundario}
                  autoCapitalize="sentences"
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
                    onPress={guardarGasto}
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
