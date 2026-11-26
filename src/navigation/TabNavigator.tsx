import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { TabParamList } from './types';
import { colors } from '../styles/colors';
import { fonts } from '../styles/fonts';
import HomeScreen from '../screens/Inicio/HomeScreen';
import IngresosScreen from '../screens/Ingresos/IngresosScreen';
import GastosScreen from '../screens/Gastos/GastosScreen';
import ReporteScreen from '../screens/Reportes/Reporte';
import ServiciosScreen from '../screens/Servicios/ServiciosScreen';
import { SafeAreaView } from 'react-native-safe-area-context';

const Tab = createBottomTabNavigator<TabParamList>();

const iconos: Record<keyof TabParamList, { activo: keyof typeof MaterialCommunityIcons.glyphMap; inactivo: keyof typeof MaterialCommunityIcons.glyphMap }> = {
  
  Inicio: { activo: 'home', inactivo: 'home' },
  Ingresos: { activo: 'cash-plus', inactivo: 'cash-plus' },
  Gastos: { activo: 'cash-minus', inactivo: 'cash-minus' },
  Reporte: { activo: 'chart-bar', inactivo: 'chart-bar' },
  Servicios: { activo: 'car-wash', inactivo: 'car-wash' }, // no se ve: tab oculto
};

export default function TabNavigator() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.tabActivo,
          tabBarInactiveTintColor: colors.tabInactivo,
          tabBarStyle: { height: 64, paddingBottom: 6, paddingTop: 6 },
          tabBarLabelStyle: { fontFamily: fonts.medium },
          tabBarIcon: ({ color, size, focused }) => {
            const icono = iconos[route.name];
            return (
              <MaterialCommunityIcons
                name={focused ? icono.activo : icono.inactivo}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen name="Inicio" component={HomeScreen} />
        <Tab.Screen name="Ingresos" component={IngresosScreen} />
        <Tab.Screen name="Gastos" component={GastosScreen} />
        <Tab.Screen name="Reporte" component={ReporteScreen} />
        {/* Servicios muestra la barra de abajo, pero sin botón propio en ella */}
        <Tab.Screen
          name="Servicios"
          component={ServiciosScreen}
          options={{ tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
}
