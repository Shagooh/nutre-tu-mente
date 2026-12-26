import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color } from '../theme';

const TRAZOS = {
  casa: 'M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5Z',
  corazon: 'M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z',
  libro: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Zm0 0v13',
  persona: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.5-4 3.5-6 7.5-6s7 2 7.5 6',
  espiral: 'M12 12.5a1.8 1.8 0 0 1 2 2c0 1.8-1.8 2.8-3.6 2.6A4.8 4.8 0 0 1 6 12c0-3.6 3-6 6.4-6A7.2 7.2 0 0 1 19.5 13c0 3-1.5 5.5-3.5 7',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
};

// Decorativo: el nombre siempre va en texto o en la etiqueta accesible del control que lo contiene.
export default function Icono({ nombre, size = 24, grosor = 1.7, tinta = color.texto, style }) {
  return <View aria-hidden style={style}>
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tinta} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      <Path d={TRAZOS[nombre]} />
    </Svg>
  </View>;
}
