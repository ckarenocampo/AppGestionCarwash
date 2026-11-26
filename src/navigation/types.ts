import type { NavigatorScreenParams } from '@react-navigation/native';

// Rutas de los tabs de abajo
export type TabParamList = {
  Inicio: undefined;
  Ingresos: undefined;
  Gastos: undefined;
  Reporte: undefined;
  // Tab oculto: muestra la barra de abajo pero no tiene botón en ella.
  // Solo se abre desde la card de Inicio.
  Servicios: undefined;
};

// Navegador raíz (stack): los tabs son una sola pantalla ("Tabs").
// Aquí van pantallas que deban abrirse ENCIMA de la barra (ocultándola).
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};
