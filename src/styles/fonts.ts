import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';

// Archivos de la fuente que se cargan al abrir la app (App.tsx).
export const fontFiles = {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
};

// Nombres para usar en los estilos: fontFamily: fonts.bold
// Con fuentes personalizadas cada grosor es una fuente distinta,
// así que en vez de fontWeight se elige la variante aquí.
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;
