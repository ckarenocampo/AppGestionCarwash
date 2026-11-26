import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../styles/colors';
import { fonts } from '../styles/fonts';

// ---------------------------------------------------------------------------
// Alerta personalizada: reemplaza a Alert.alert con el estilo de la app.
//
// Uso dentro de cualquier pantalla:
//   const { mostrarAlerta, confirmar } = useAlerta();
//   mostrarAlerta({ tipo: 'exito', titulo: 'Listo', mensaje: 'Se guardó.' });
//   confirmar({ titulo: 'Eliminar', mensaje: '¿Seguro?', onConfirmar: () => borrar() });
// ---------------------------------------------------------------------------

export type TipoAlerta = 'exito' | 'error' | 'info' | 'peligro';

export type BotonAlerta = {
  texto: string;
  // primario = botón relleno; cancelar = botón con borde; peligro = botón rojo
  estilo?: 'primario' | 'cancelar' | 'peligro';
  onPress?: () => void | Promise<void>;
};

export type OpcionesAlerta = {
  tipo?: TipoAlerta;
  titulo: string;
  mensaje?: string;
  botones?: BotonAlerta[]; // si no se pasan, se muestra solo "Aceptar"
};

export type OpcionesConfirmar = {
  titulo: string;
  mensaje?: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  tipo?: TipoAlerta; // por defecto 'peligro' (pensado para eliminar)
  onConfirmar: () => void | Promise<void>;
};

type ContextoAlerta = {
  mostrarAlerta: (opciones: OpcionesAlerta) => void;
  confirmar: (opciones: OpcionesConfirmar) => void;
};

// Ícono y colores de cada tipo de alerta
const estiloPorTipo: Record<
  TipoAlerta,
  { icono: keyof typeof MaterialCommunityIcons.glyphMap; color: string; fondo: string }
> = {
  exito: { icono: 'check-circle', color: colors.exito, fondo: colors.exitoFondo },
  error: { icono: 'alert-circle', color: colors.error, fondo: colors.errorFondo },
  info: { icono: 'information', color: colors.secundario, fondo: colors.primarioFondo },
  peligro: { icono: 'trash-can-outline', color: colors.error, fondo: colors.errorFondo },
};

const AlertaContext = createContext<ContextoAlerta | null>(null);

export function useAlerta() {
  const ctx = useContext(AlertaContext);
  if (!ctx) throw new Error('useAlerta debe usarse dentro de <AlertaProvider>');
  return ctx;
}

// Va una sola vez en App.tsx, envolviendo la navegación.
export function AlertaProvider({ children }: { children: ReactNode }) {
  const [alerta, setAlerta] = useState<OpcionesAlerta | null>(null);

  const mostrarAlerta = useCallback((opciones: OpcionesAlerta) => setAlerta(opciones), []);

  const confirmar = useCallback(
    ({ titulo, mensaje, textoConfirmar = 'Eliminar', textoCancelar = 'Cancelar', tipo = 'peligro', onConfirmar }: OpcionesConfirmar) =>
      setAlerta({
        tipo,
        titulo,
        mensaje,
        botones: [
          { texto: textoCancelar, estilo: 'cancelar' },
          { texto: textoConfirmar, estilo: tipo === 'peligro' ? 'peligro' : 'primario', onPress: onConfirmar },
        ],
      }),
    []
  );

  const valor = useMemo(() => ({ mostrarAlerta, confirmar }), [mostrarAlerta, confirmar]);

  return (
    <AlertaContext.Provider value={valor}>
      {children}
      <AlertaModal alerta={alerta} onCerrar={() => setAlerta(null)} />
    </AlertaContext.Provider>
  );
}

function AlertaModal({ alerta, onCerrar }: { alerta: OpcionesAlerta | null; onCerrar: () => void }) {
  // Animación de entrada: la tarjeta crece un poco y aparece
  // (useState con inicializador: el valor animado se crea una sola vez)
  const [escala] = useState(() => new Animated.Value(0.9));
  const [opacidad] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!alerta) return;
    escala.setValue(0.9);
    opacidad.setValue(0);
    Animated.parallel([
      Animated.spring(escala, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }),
      Animated.timing(opacidad, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
  }, [alerta, escala, opacidad]);

  if (!alerta) return null;

  const tipo = estiloPorTipo[alerta.tipo ?? 'info'];
  const botones: BotonAlerta[] = alerta.botones?.length
    ? alerta.botones
    : [{ texto: 'Aceptar', estilo: 'primario' }];

  // Cierra primero y luego ejecuta la acción del botón.
  // Así, si la acción muestra otra alerta (por ejemplo un error), esa se ve.
  const presionar = (boton: BotonAlerta) => {
    onCerrar();
    boton.onPress?.();
  };

  // "Cancelar" (o el único botón) es lo que hace el "atrás" de Android
  const botonCancelar = botones.find((b) => b.estilo === 'cancelar');

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => (botonCancelar ? presionar(botonCancelar) : onCerrar())}
    >
      <View style={styles.fondo}>
        <Animated.View style={[styles.tarjeta, { opacity: opacidad, transform: [{ scale: escala }] }]}>
          <View style={[styles.circuloIcono, { backgroundColor: tipo.fondo }]}>
            <MaterialCommunityIcons name={tipo.icono} size={34} color={tipo.color} />
          </View>

          <Text style={styles.titulo}>{alerta.titulo}</Text>
          {!!alerta.mensaje && <Text style={styles.mensaje}>{alerta.mensaje}</Text>}

          <View style={styles.filaBotones}>
            {botones.map((boton) => {
              const estilo = boton.estilo ?? 'primario';
              return (
                <Pressable
                  key={boton.texto}
                  onPress={() => presionar(boton)}
                  style={({ pressed }) => [
                    styles.boton,
                    estilo === 'cancelar' && styles.botonCancelar,
                    estilo === 'primario' && { backgroundColor: colors.primario },
                    estilo === 'peligro' && { backgroundColor: colors.error },
                    pressed && styles.presionado,
                  ]}
                >
                  <Text style={[styles.textoBoton, estilo === 'cancelar' && styles.textoBotonCancelar]}>
                    {boton.texto}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: colors.overlay,
  },
  tarjeta: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.textoClaro,
    borderRadius: 20,
    paddingTop: 28,
    paddingHorizontal: 22,
    paddingBottom: 20,
    alignItems: 'center',
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  circuloIcono: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  titulo: {
    fontSize: 18,
    fontFamily: fonts.bold,
    color: colors.texto,
    textAlign: 'center',
  },
  mensaje: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textoSecundario,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  filaBotones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    alignSelf: 'stretch',
  },
  boton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  botonCancelar: {
    backgroundColor: colors.textoClaro,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  textoBoton: { color: colors.textoClaro, fontFamily: fonts.semiBold, fontSize: 15 },
  textoBotonCancelar: { color: colors.texto },
  presionado: { opacity: 0.75 },
});
