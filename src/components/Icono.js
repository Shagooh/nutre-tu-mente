import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color } from '../theme';

export const TRAZOS = {
  casa: 'M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5Z',
  corazon: 'M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z',
  libro: 'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Zm0 0v13',
  persona: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.5-4 3.5-6 7.5-6s7 2 7.5 6',
  espiral: 'M12 12.5a1.8 1.8 0 0 1 2 2c0 1.8-1.8 2.8-3.6 2.6A4.8 4.8 0 0 1 6 12c0-3.6 3-6 6.4-6A7.2 7.2 0 0 1 19.5 13c0 3-1.5 5.5-3.5 7',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  hoja: 'M5 19C5 9 11 5 20 4c0 9-4 15-13 15M4 21c2-5 5-8 9-10',
  luna: 'M20 14A8.2 8.2 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z',
  rayo: 'M13.5 3 6 13.5h5l-1 7.5 8-11h-5.5Z',
  gota: 'M12 3c4 4.8 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6.2 6-11Z',
  fuego: 'M12.5 3c.5 4 5.5 6 5.5 11.3A6 6 0 0 1 6 14.5c0-2.3 1-4 2.3-5.3.4 1.3 1 2 2 2.3C11.5 8.5 10.5 6 12.5 3Z',
  nube: 'M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 18Z',
  dos: 'M8.5 5a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6M16 7a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 16 7M3 19.5c0-3.5 2.3-6 5.5-6s5.5 2.5 5.5 6M15.5 14.5c3 0 5 2 5 5',
  duda: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.01',
  arbol: 'M12 21v-8M12 16l3-3M12 3a5 5 0 0 1 4.5 7A4 4 0 0 1 13 16h-2a4 4 0 0 1-3.5-6A5 5 0 0 1 12 3Z',
  avanzar: 'M9 5l7 7-7 7',
};

// Decorativo: el nombre siempre va en texto o en la etiqueta accesible del control que lo contiene.
export default function Icono({ nombre, size = 24, grosor = 1.7, tinta = color.texto, style }) {
  return <View aria-hidden style={style}>
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={tinta} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      <Path d={TRAZOS[nombre]} />
    </Svg>
  </View>;
}
