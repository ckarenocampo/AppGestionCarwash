import { View } from 'react-native';
import { SegmentedButtons } from 'react-native-paper';
import { colors } from '../styles/colors';
import { globalStyles } from '../styles/globalStyles';
import { opcionesPeriodo, type Periodo } from '../utils/periodo';

type Props = {
  value: Periodo;
  onChange: (p: Periodo) => void;
};

// Tabs Hoy / Semana / Mes con el diseño de "riel" gris y botón activo elevado.
// Úsalo en cualquier pantalla: <FiltroPeriodo value={periodo} onChange={setPeriodo} />
export default function FiltroPeriodo({ value, onChange }: Props) {
  return (
    <View style={globalStyles.segmentoContenedor}>
      <SegmentedButtons
        value={value}
        onValueChange={onChange}
        density="small"
        style={globalStyles.segmentoGrupo}
        theme={{
          colors: {
            secondaryContainer: colors.textoClaro,
            outline: 'transparent',
          },
        }}
        buttons={opcionesPeriodo.map((op) => {
          const activo = value === op.value;
          return {
            ...op,
            checkedColor: colors.primario,
            uncheckedColor: colors.textoSecundario,
            style: activo ? globalStyles.segmentoBotonActivo : globalStyles.segmentoBoton,
            labelStyle: activo ? globalStyles.segmentoTextoActivo : globalStyles.segmentoTexto,
          };
        })}
      />
    </View>
  );
}
