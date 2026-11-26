import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { RootStackParamList, TabParamList } from '../../navigation/types';
import { colors } from '../../styles/colors';
import { globalStyles } from '../../styles/globalStyles';

// Inicio es un tab, pero también puede abrir pantallas del stack raíz.
// CompositeScreenProps combina los dos tipos de navegación.
type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Inicio'>,
  NativeStackScreenProps<RootStackParamList>
>;

// A dónde puede llevar una card: cualquier tab (incluido Servicios, que está oculto)
type Ruta = keyof TabParamList;

// Nombre válido de ícono: TypeScript te avisa si escribes uno que no existe.
// Busca íconos en https://icons.expo.fyi (filtra por MaterialCommunityIcons)
type NombreIcono = keyof typeof MaterialCommunityIcons.glyphMap;

type Opcion = {
  titulo: string;
  descripcion: string;
  icono: NombreIcono;
  color: string; // color del ícono
  fondo: string; // fondo clarito del círculo del ícono
  ruta?: Ruta; // pantalla a la que lleva (sin ruta = próximamente)
};

const opciones: Opcion[] = [
  {
    titulo: 'Servicios',
    descripcion: 'Catálogo y precios',
    icono: 'car-wash',
    color: colors.secundario,
    fondo: colors.primarioFondo,
    ruta: 'Servicios',
  },
  {
    titulo: 'Ingresos',
    descripcion: 'Registra lo cobrado',
    icono: 'cash-plus',
    color: colors.exito,
    fondo: colors.exitoFondo,
    ruta: 'Ingresos',
  },
  {
    titulo: 'Gastos',
    descripcion: 'Controla tus salidas',
    icono: 'cash-minus',
    color: colors.error,
    fondo: colors.errorFondo,
    ruta: 'Gastos',
  },
  {
    titulo: 'Reportes',
    descripcion: 'Balance y servicios top',
    icono: 'chart-bar',
    color: colors.alerta,
    fondo: colors.alertaFondo,
    ruta: 'Reporte',
  },
];

const fechaDeHoy = () =>
  new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export default function HomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={globalStyles.pantalla} edges={['top']}>
      <ScrollView contentContainerStyle={globalStyles.encabezado}>
        <Text style={globalStyles.titulo}>Bienvenido</Text>
        <Text style={globalStyles.subtitulo}>Hoy es {fechaDeHoy()}</Text>

        {/* Cards en cuadrícula de 2 columnas */}
        <View style={globalStyles.cardsContainer}>
          {opciones.map((op) => {
            const deshabilitada = !op.ruta;
            return (
              <Pressable
                key={op.titulo}
                disabled={deshabilitada}
                onPress={() => op.ruta && navigation.navigate(op.ruta)}
                style={({ pressed }) => [
                  globalStyles.card,
                  { borderTopColor: op.color }, // franja de color arriba
                  pressed && globalStyles.cardPresionada,
                  deshabilitada && globalStyles.cardDeshabilitada,
                ]}
              >
                <View style={[globalStyles.cardIcono, { backgroundColor: op.fondo }]}>
                  <MaterialCommunityIcons name={op.icono} size={28} color={op.color} />
                </View>

                <View>
                  <Text style={globalStyles.cardTitle}>{op.titulo}</Text>
                  <Text style={globalStyles.cardDescripcion}>{op.descripcion}</Text>
                </View>

                {!deshabilitada && (
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={18}
                    color={colors.textoSecundario}
                    style={globalStyles.cardFlecha}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
