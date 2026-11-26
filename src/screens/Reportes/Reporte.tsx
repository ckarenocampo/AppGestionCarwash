import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import FiltroPeriodo from '../../components/FiltroPeriodo';
import { obtenerIngresos, type Ingreso } from '../../storage/ingresos';
import { obtenerGastos, type Gasto } from '../../storage/gastos';
import { colors } from '../../styles/colors';
import { globalStyles } from '../../styles/globalStyles';
import { filtrarPorPeriodo, formatoMoneda, type Periodo } from '../../utils/periodo';

const ALTURA_GRAFICO = 140; // alto máximo de las barras, en px

// ---------- Cálculos (funciones puras: reciben datos y devuelven resultados) ----------

type Grupo = { etiqueta: string; ingresos: number; gastos: number };

// Arma los grupos del gráfico según el periodo:
// hoy -> franjas de 3 horas, semana -> días L..D, mes -> semanas S1..S5
function agruparParaGrafico(ingresos: Ingreso[], gastos: Gasto[], p: Periodo): Grupo[] {
  let etiquetas: string[];
  let indiceDe: (fecha: Date) => number;

  if (p === 'hoy') {
    etiquetas = ['6h', '9h', '12h', '15h', '18h', '21h'];
    // 6-8:59 -> 0, 9-11:59 -> 1 ... antes de las 6 va al primero, después de 21 al último
    indiceDe = (f) => Math.min(5, Math.max(0, Math.floor((f.getHours() - 6) / 3)));
  } else if (p === 'semana') {
    etiquetas = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    indiceDe = (f) => (f.getDay() + 6) % 7; // lunes = 0 ... domingo = 6
  } else {
    etiquetas = ['S1', 'S2', 'S3', 'S4', 'S5'];
    indiceDe = (f) => Math.min(4, Math.floor((f.getDate() - 1) / 7));
  }

  const grupos: Grupo[] = etiquetas.map((etiqueta) => ({ etiqueta, ingresos: 0, gastos: 0 }));
  ingresos.forEach((i) => (grupos[indiceDe(new Date(i.fecha))].ingresos += i.precio));
  gastos.forEach((g) => (grupos[indiceDe(new Date(g.fecha))].gastos += g.precio));
  return grupos;
}

type TopServicio = { nombre: string; cantidad: number; total: number };

// Cuenta cuántas veces se vendió cada servicio y cuánto dejó; devuelve los 5 primeros
function serviciosMasVendidos(ingresos: Ingreso[]): TopServicio[] {
  const mapa: Record<string, TopServicio> = {};
  ingresos.forEach((i) => {
    const nombre = i.servicio_nombre;
    if (!mapa[nombre]) mapa[nombre] = { nombre, cantidad: 0, total: 0 };
    mapa[nombre].cantidad += 1;
    mapa[nombre].total += i.precio;
  });
  return Object.values(mapa)
    .sort((a, b) => b.cantidad - a.cantidad || b.total - a.total)
    .slice(0, 5);
}

// ---------- Pantalla ----------

export default function Reporte() {
  const [periodo, setPeriodo] = useState<Periodo>('hoy');
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [gastos, setGastos] = useState<Gasto[]>([]);

  // Recarga los datos cada vez que entras al tab (así ves lo último registrado)
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      Promise.all([obtenerIngresos(), obtenerGastos()])
        .then(([listaIngresos, listaGastos]) => {
          if (!activo) return;
          setIngresos(listaIngresos);
          setGastos(listaGastos);
        })
        .catch((error) => console.error('Error al cargar el reporte:', error));
      return () => {
        activo = false;
      };
    }, [])
  );

  // Todo esto se calcula en cada render a partir del estado (no hace falta guardarlo)
  const ingresosPeriodo = filtrarPorPeriodo(ingresos, periodo);
  const gastosPeriodo = filtrarPorPeriodo(gastos, periodo);

  const totalIngresos = ingresosPeriodo.reduce((s, i) => s + i.precio, 0);
  const totalGastos = gastosPeriodo.reduce((s, g) => s + g.precio, 0);
  const balance = totalIngresos - totalGastos;

  const grupos = agruparParaGrafico(ingresosPeriodo, gastosPeriodo, periodo);
  const maximo = Math.max(1, ...grupos.map((g) => Math.max(g.ingresos, g.gastos)));

  const top = serviciosMasVendidos(ingresosPeriodo);
  const maxCantidad = top[0]?.cantidad ?? 1;

  return (
    <SafeAreaView style={globalStyles.pantalla} edges={['top']}>
      <ScrollView contentContainerStyle={globalStyles.reporteContenido}>
        <Text style={globalStyles.titulo}>Reporte</Text>
        <Text style={globalStyles.textoSecundario}>Resumen de ingresos vs. gastos</Text>
        <FiltroPeriodo value={periodo} onChange={setPeriodo} />

        {/* ---------- 1. Cards resumen ---------- */}
        <View style={globalStyles.resumenFila}>
          {/* Card ingresos */}
          <View style={[globalStyles.resumenCard, globalStyles.itemIngreso]}>
            <View style={[globalStyles.resumenIcono, { backgroundColor: colors.exitoFondo }]}>
              <MaterialCommunityIcons name="arrow-up" size={18} color={colors.exito} />
            </View>
            <Text style={globalStyles.resumenEtiqueta}>Ingresos</Text>
            <Text style={[globalStyles.resumenMonto, { color: colors.exito }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatoMoneda(totalIngresos)}
            </Text>
            <Text style={globalStyles.resumenDetalle}>{ingresosPeriodo.length} registro(s)</Text>
          </View>
          {/* Card gastos */}
          <View style={[globalStyles.resumenCard, globalStyles.itemGasto]}>
            <View style={[globalStyles.resumenIcono, { backgroundColor: colors.errorFondo }]}>
              <MaterialCommunityIcons name="arrow-down" size={18} color={colors.error} />
            </View>
            <Text style={globalStyles.resumenEtiqueta}>Gastos</Text>
            <Text style={[globalStyles.resumenMonto, { color: colors.error }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatoMoneda(totalGastos)}
            </Text>
            <Text style={globalStyles.resumenDetalle}>{gastosPeriodo.length} registro(s)</Text>
          </View>

          {/* Card balance */}
          <View style={[globalStyles.resumenCard, globalStyles.balanceCard]}>
            <View
              style={[
                globalStyles.resumenIcono,
                { backgroundColor: balance >= 0 ? colors.exitoFondo : colors.errorFondo },
              ]}
            >
              <MaterialCommunityIcons
                name={balance >= 0 ? 'trending-up' : 'trending-down'}
                size={18}
                color={balance >= 0 ? colors.exito : colors.error}
              />
            </View>
            <Text style={globalStyles.balanceEtiqueta}>Balance</Text>
            <Text style={globalStyles.balanceMonto} numberOfLines={1} adjustsFontSizeToFit>
              {balance < 0 ? '-' : ''}
              {formatoMoneda(Math.abs(balance))}
            </Text>
            <Text style={globalStyles.balanceDetalle}>{balance >= 0 ? 'Ganancia' : 'Pérdida'}</Text>
          </View>
        </View>

        {/* ---------- 2. Gráfico de barras ---------- */}
        <View style={globalStyles.seccionCard}>
          <Text style={globalStyles.seccionTitulo}>Movimientos</Text>

          <View style={globalStyles.leyenda}>
            <View style={[globalStyles.leyendaPunto, { backgroundColor: colors.exito }]} />
            <Text style={globalStyles.leyendaTexto}>Ingresos</Text>
            <View style={[globalStyles.leyendaPunto, { backgroundColor: colors.error }]} />
            <Text style={globalStyles.leyendaTexto}>Gastos</Text>
          </View>

          <View style={[globalStyles.grafico, { height: ALTURA_GRAFICO + 24 }]}>
            {grupos.map((g) => (
              <View key={g.etiqueta} style={globalStyles.graficoColumna}>
                <View style={[globalStyles.graficoBarras, { height: ALTURA_GRAFICO }]}>
                  {/* Altura proporcional al valor más alto del gráfico */}
                  <View
                    style={[
                      globalStyles.graficoBarra,
                      { height: (g.ingresos / maximo) * ALTURA_GRAFICO, backgroundColor: colors.exito },
                    ]}
                  />
                  <View
                    style={[
                      globalStyles.graficoBarra,
                      { height: (g.gastos / maximo) * ALTURA_GRAFICO, backgroundColor: colors.error },
                    ]}
                  />
                </View>
                <Text style={globalStyles.graficoEtiqueta}>{g.etiqueta}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ---------- 3. Servicios más vendidos ---------- */}
        <View style={globalStyles.seccionCard}>
          <Text style={globalStyles.seccionTitulo}>Servicios más vendidos</Text>

          {top.length === 0 ? (
            <Text style={globalStyles.resumenDetalle}>No hay ventas en este periodo.</Text>
          ) : (
            top.map((s, indice) => (
              <View key={s.nombre} style={globalStyles.topFila}>
                <View style={[globalStyles.topPosicion, indice === 0 && globalStyles.topPosicionPrimera]}>
                  <Text style={[globalStyles.topPosicionTexto, indice === 0 && { color: colors.textoClaro }]}>
                    {indice + 1}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={globalStyles.topEncabezado}>
                    <Text style={globalStyles.topNombre} numberOfLines={1}>
                      {s.nombre}
                    </Text>
                    <Text style={globalStyles.topTotal}>{formatoMoneda(s.total)}</Text>
                  </View>
                  {/* Barra de progreso: proporcional al servicio más vendido */}
                  <View style={globalStyles.topBarraFondo}>
                    <View style={[globalStyles.topBarra, { width: `${(s.cantidad / maxCantidad) * 100}%` }]} />
                  </View>
                  <Text style={globalStyles.resumenDetalle}>
                    {s.cantidad} {s.cantidad === 1 ? 'venta' : 'ventas'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
