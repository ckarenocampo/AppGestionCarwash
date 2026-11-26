import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';
import RootNavigator from './src/navigation/RootNavigator';
import SplashAnimado from './src/components/SplashAnimado';
import { fontFiles } from './src/styles/fonts';
import { initDb } from './src/storage/db';
import { PaperProvider } from 'react-native-paper';
import { AlertaProvider } from './src/components/Alerta';

// Mantiene visible el splash nativo hasta que lo ocultemos nosotros.
// Va fuera del componente, como indica la documentación de Expo.
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const [dbLista, setDbLista] = useState(false);
  const [mostrarSplash, setMostrarSplash] = useState(true);

  // Inicializa la base de datos al iniciar la app
  useEffect(() => {
    initDb()
      .then(() => setDbLista(true))
      .catch((error) => {
        console.error('Error al inicializar la base de datos:', error);
      });
  }, []);

  const fuentesListas = fontsLoaded || !!fontError;
  const appLista = fuentesListas && dbLista;

  const quitarSplash = useCallback(() => setMostrarSplash(false), []);

  return (
    <View style={{ flex: 1 }}>
      {/* La app se monta cuando todo cargó; el splash queda encima y se desvanece */}
      {appLista && (
        <PaperProvider>
          <SafeAreaProvider>
            {/* AlertaProvider permite usar useAlerta() en cualquier pantalla */}
            <AlertaProvider>
              <NavigationContainer>
                <RootNavigator />
              </NavigationContainer>
            </AlertaProvider>
          </SafeAreaProvider>
        </PaperProvider>    
      )}

      {mostrarSplash && <SplashAnimado appLista={appLista} onTerminado={quitarSplash} />}
    </View>
  );
}
