import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Stack principal de la app:
// - "Tabs": la barra de abajo (Inicio, Ingresos, Gastos, Reporte y Servicios oculto)
// Las pantallas que deban tapar la barra de abajo se agregan aquí.
export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
    </Stack.Navigator>
  );
}
