import { StyleSheet, View } from 'react-native';
import { emotionalPalettes } from '../../roble/emotions';
import Icono from './Icono';

export const TINTA_EMOCION = '#26252A';
// Propuesta visual pendiente de revisión clínica. No sustituye el campo `icono` del contenido.
export const ICONOS_EMOCION = {
  tranquila: 'hoja', contenta: 'sol', cansada: 'luna', ansiosa: 'espiral', estresada: 'rayo',
  triste: 'gota', enojada: 'fuego', aburrida: 'nube', sola: 'dos', 'no-se': 'duda',
};

// El nombre de la emoción va siempre en el texto o la etiqueta del control que lo contiene.
export default function IconoEmocion({ id, size = 46, style }) {
  return <View aria-hidden style={[s.circulo, { width: size, height: size, borderRadius: size / 2, backgroundColor: emotionalPalettes[id].base }, style]}>
    <Icono nombre={ICONOS_EMOCION[id]} size={size * 0.52} tinta={TINTA_EMOCION} />
  </View>;
}

const s = StyleSheet.create({ circulo: { alignItems: 'center', justifyContent: 'center' } });
