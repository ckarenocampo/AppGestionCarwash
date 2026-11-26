import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

type Props = {
  // true cuando ya cargaron fuentes y base de datos
  appLista: boolean;
  // se llama cuando termina la animación, para quitar el splash
  onTerminado: () => void;
};

// Splash dentro de la app: muestra assets/splash.png (fondo azul primario + logo) a pantalla completa y se desvanece cuando la app está lista.
export default function SplashAnimado({ appLista, onTerminado }: Props) {
  // Valor animado de la opacidad (se crea una sola vez)
  const [opacidad] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!appLista) return;
    Animated.timing(opacidad, {
      toValue: 0,
      duration: 500,
      delay: 300, // deja ver el logo un momento
      useNativeDriver: true,
    }).start(() => onTerminado());
  }, [appLista, opacidad, onTerminado]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: opacidad }]} pointerEvents="none">
      <Image
        source={require('../../assets/splash.png')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        // Cuando nuestra imagen ya se pintó, quitamos el splash nativo (sin parpadeo)
        onLoadEnd={() => SplashScreen.hide()}
      />
    </Animated.View>
  );
}
