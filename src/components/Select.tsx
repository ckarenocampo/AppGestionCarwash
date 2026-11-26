import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Menu, TextInput } from 'react-native-paper';
import { colors } from '../styles/colors';
import { fonts } from '../styles/fonts';

type Props<T> = {
  label: string;                          // texto del campo: "Servicio", "Categoría"...
  options: T[];                          // cualquier lista de objetos
  selected: T | null;                 // el objeto elegido
  onSelected: (item: T) => void;       // devuelve el OBJETO completo
  getLabel: (item: T) => string;          // cómo mostrar cada opción
  getKey: (item: T) => string | number;   // identificador único de cada opción
  getDescripcion?: (item: T) => string;   // texto extra opcional (ej. el precio)
  placeholder?: string;
  textoVacio?: string;
  disabled?: boolean;
};

export default function Select<T,>({
  label,
  options,
  selected,
  onSelected,
  getLabel,
  getKey,
  getDescripcion,
  placeholder = 'Selecciona una opción',
  textoVacio = 'No hay opciones disponibles',
  disabled = false,
}: Props<T>) {
  const [abierto, setAbierto] = useState(false);
  // Ancho real del input en pantalla (se mide con onLayout)
  const [anchoInput, setAnchoInput] = useState(0);
  const keySeleccionado = selected ? getKey(selected) : null;

  return (
    <Menu
      visible={abierto}
      onDismiss={() => setAbierto(false)}
      anchorPosition="bottom"
      // La lista usa el mismo ancho que el input
      style={anchoInput ? { width: anchoInput } : undefined}
      contentStyle={{
        backgroundColor: colors.textoClaro,
        ...(anchoInput ? { width: anchoInput } : null),
      }}
      anchor={
        <Pressable
          onPress={() => !disabled && setAbierto(true)}
          // onLayout se ejecuta cuando el input se dibuja y nos da su tamaño
          onLayout={(e) => setAnchoInput(e.nativeEvent.layout.width)}
        >
          <View pointerEvents="none">
            <TextInput
              mode="outlined"
              label={label}
              value={selected ? getLabel(selected) : ''}
              placeholder={placeholder}
              editable={false}
              disabled={disabled}
              right={<TextInput.Icon icon={abierto ? 'menu-up' : 'menu-down'} />}
              outlineColor={colors.borde}
              activeOutlineColor={colors.secundario}
              contentStyle={{ fontFamily: fonts.regular }}
            />
          </View>
        </Pressable>
      }
    >
      {options.length === 0 ? (
        <Menu.Item title={textoVacio} disabled />
      ) : (
        options.map((item) => {
          const key = getKey(item);
          const descripcion = getDescripcion?.(item);
          return (
            <Menu.Item
              key={key}
              title={descripcion ? `${getLabel(item)}  ·  ${descripcion}` : getLabel(item)}
              leadingIcon={key === keySeleccionado ? 'check' : undefined}
              titleStyle={{ fontFamily: fonts.regular }}
              onPress={() => {
                onSelected(item);
                setAbierto(false);
              }}
            />
          );
        })
      )}
    </Menu>
  );
}