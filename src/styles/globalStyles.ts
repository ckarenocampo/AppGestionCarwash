import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { fonts } from './fonts';

// Estilos compartidos por todas las pantallas.
// Uso: import { globalStyles } from '../../styles/globalStyles';
//      <View style={globalStyles.container}>
export const globalStyles = StyleSheet.create({
  // Pantalla
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.fondo,
  },
  titulo: { fontSize: 22, fontFamily: fonts.bold, color: colors.texto },

  // Botones
  boton: {
    backgroundColor: colors.primario,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  textoBoton: { color: colors.textoClaro, fontFamily: fonts.semiBold },
  presionado: { opacity: 0.75 },

  // Botón flotante (FAB)
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primario,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 4,
  },
  fabTexto: { color: colors.textoClaro, fontFamily: fonts.semiBold, marginLeft: 8 },

  // Pantalla con contenido arriba (no centrado)
  pantalla: {
    flex: 1,
    backgroundColor: colors.fondo,
  },
  encabezado: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  fecha: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.textoSecundario,
    textTransform: 'capitalize',
  },
  contenido: {
    flex: 1,
    paddingHorizontal: 20,
  },
  textoVacio: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: colors.textoSecundario,
    textAlign: 'center',
    marginTop: 40,
  },

  // Modal centrado
  modalFondo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.overlay,
  },
  modalTarjeta: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.textoClaro,
    borderRadius: 16,
    padding: 20,
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  modalEncabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitulo: { fontSize: 18, fontFamily: fonts.bold, color: colors.texto },
  modalBotones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  botonSecundario: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  textoBotonSecundario: { color: colors.texto, fontFamily: fonts.semiBold },

  // Texto normal
  texto: { fontSize: 15, fontFamily: fonts.regular, color: colors.texto },

  textoSecundario: { fontSize: 15, fontFamily: fonts.regular, color: colors.textoSecundario },

  //Formulario
  label: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colors.texto,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontFamily: fonts.regular,
    color: colors.texto,
  },
  error: {
    color: colors.error,
    fontSize: 12,
    fontFamily: fonts.regular,
    marginBottom: 8,
  },  
  textarea: {
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontFamily: fonts.regular,
    color: colors.texto,
    minHeight: 80, // altura mínima para el textarea
    textAlignVertical: 'top', // para que el texto comience desde arriba en Android
  },

  // Lista de servicios
  lista: {
    paddingHorizontal: 20,
    paddingBottom: 96, // espacio para que el botón flotante no tape el último
    gap: 12,
  },
  itemServicio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: colors.textoClaro,
    borderRadius: 14,
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: colors.borde,
  },
  itemIcono: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primarioFondo,
  },
  itemInfo: {
    flex: 1, // ocupa el espacio libre y empuja precio y botón a la derecha
    gap: 6,
  },
  itemNombre: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.texto },
  itemPrecio: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.exitoFondo,
    color: colors.exito,
    fontSize: 14,
    fontFamily: fonts.bold,
    overflow: 'hidden', // necesario en iOS para redondear el fondo del Text
  },
  botonEliminar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.errorFondo,
  },

  // Cards Inicio
  subtitulo: { fontSize: 14, fontFamily: fonts.regular, color: colors.textoSecundario, marginTop: 2 },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 20,
  },
  card: {
    width: '48%',
    minHeight: 150,
    padding: 16,
    justifyContent: 'space-between',
    backgroundColor: colors.textoClaro,
    borderRadius: 18,
    borderTopWidth: 4, // franja de color (el color lo pone cada card)
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardPresionada: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  cardDeshabilitada: { opacity: 0.55 },
  cardIcono: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.texto, marginTop: 12 },
  cardDescripcion: { fontSize: 12, fontFamily: fonts.regular, color: colors.textoSecundario, marginTop: 2 },
  cardFlecha: { position: 'absolute', top: 16, right: 16 },

  // Variante de la lista para ingresos (montos positivos)
  itemIngreso: {
    borderLeftWidth: 4,
    borderLeftColor: colors.exito,
  },
  itemIconoIngreso: { backgroundColor: colors.exitoFondo },
  itemPrecioIngreso: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.exito,
  },

  // Variante de la lista para gastos (montos negativos)
  itemGasto: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  itemIconoGasto: { backgroundColor: colors.errorFondo },
  itemFecha: { fontSize: 12, fontFamily: fonts.regular, color: colors.textoSecundario },
  itemPrecioGasto: {
    fontSize: 16,
    fontFamily: fonts.bold,
    color: colors.error,
  },
  botonEliminarNeutro: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.fondo,
  },

  // Tabs de filtro (SegmentedButtons de Paper)
  segmentoContenedor: {
    marginTop: 14,
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.fondoNeutro, // "riel" gris donde se mueve el botón activo
  },
  segmentoGrupo: { borderWidth: 0 },
  segmentoBoton: {
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  segmentoBotonActivo: {
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: colors.textoClaro, // "pastilla" blanca elevada
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  segmentoTexto: { fontFamily: fonts.medium, fontSize: 13 },
  segmentoTextoActivo: { fontFamily: fonts.semiBold, fontSize: 13 },

  // ---------- Reporte ----------
  reporteContenido: { padding: 20, paddingBottom: 40, gap: 14 },

  // Cards resumen
  resumenFila: { flexDirection: 'row', gap: 8 },
  resumenCard: {
    flex: 1, // las 3 cards se reparten el ancho por igual
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: colors.textoClaro,
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  resumenIcono: {
    width: 28,
    height: 28,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  resumenEtiqueta: { fontSize: 12, fontFamily: fonts.medium, color: colors.textoSecundario },
  // adjustsFontSizeToFit en el Text achica el número si no cabe
  resumenMonto: { fontSize: 17, fontFamily: fonts.bold, marginTop: 2 },
  resumenDetalle: { fontSize: 11, fontFamily: fonts.regular, color: colors.textoSecundario, marginTop: 2 },

  // Balance: se combina con resumenCard y cambia fondo y textos
  balanceCard: {
    backgroundColor: colors.primario,
    borderLeftWidth: 4,
    borderLeftColor: colors.secundario,
    shadowOpacity: 0.2,
    elevation: 4,
  },
  balanceEtiqueta: { fontSize: 12, fontFamily: fonts.medium, color: colors.borde },
  balanceMonto: { fontSize: 17, fontFamily: fonts.bold, color: colors.textoClaro, marginTop: 2 },
  balanceDetalle: { fontSize: 11, fontFamily: fonts.regular, color: colors.borde, marginTop: 2 },

  // Secciones (gráfico y top)
  seccionCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.textoClaro,
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  seccionTitulo: { fontSize: 16, fontFamily: fonts.semiBold, color: colors.texto, marginBottom: 8 },

  // Gráfico de barras
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  leyendaPunto: { width: 10, height: 10, borderRadius: 5 },
  leyendaTexto: { fontSize: 12, fontFamily: fonts.regular, color: colors.textoSecundario, marginRight: 10 },
  grafico: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: colors.fondoNeutro,
  },
  graficoColumna: { flex: 1, alignItems: 'center' },
  graficoBarras: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  graficoBarra: { width: 10, minHeight: 2, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  graficoEtiqueta: { fontSize: 11, fontFamily: fonts.medium, color: colors.textoSecundario, marginTop: 6 },

  // Servicios más vendidos
  topFila: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  topPosicion: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.fondoNeutro,
  },
  topPosicionPrimera: { backgroundColor: colors.alerta }, // el #1 en dorado
  topPosicionTexto: { fontSize: 13, fontFamily: fonts.bold, color: colors.texto },
  topEncabezado: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  topNombre: { flex: 1, fontSize: 14, fontFamily: fonts.semiBold, color: colors.texto },
  topTotal: { fontSize: 14, fontFamily: fonts.bold, color: colors.exito },
  topBarraFondo: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.fondoNeutro,
    marginTop: 6,
    overflow: 'hidden',
  },
  topBarra: { height: 6, borderRadius: 3, backgroundColor: colors.secundario },

  // Botón circular para volver atrás (pantallas que se abren encima de los tabs)
  botonVolver: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.textoClaro,
    marginBottom: 10,
    shadowColor: colors.sombraModal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
});
