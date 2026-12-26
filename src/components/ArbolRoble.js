import { memo } from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Ellipse } from 'react-native-svg';
import { Oak } from '../../roble/OakScene';
import { EMOCIONES_CHECKIN } from '../content/checkin';
import { diasRegistrados, mesEnPalabras } from '../fechas';
import BellotaRoble from './BellotaRoble';
import { TRAZOS } from './Icono';
import { ICONOS_EMOCION } from './IconoEmocion';

function Grupo({ onClick, style, 'data-day': dia, ...props }) {
  return <G {...props} onPress={onClick} />;
}
// Encuadre por días registrados: [días, centro x, centro y, lado]. Se abre a la vez que crece el árbol,
// de modo que no recorta la copa ni hace que parezca más pequeño que el día anterior.
const ENCUADRES = [[3, 507, 540, 480], [7, 505, 532, 500], [11, 475, 565, 610], [14, 465, 573, 710], [17, 465, 530, 870], [20, 468, 490, 980], [23, 470, 445, 1040]];
export function encuadre(dias) {
  const fin = ENCUADRES.findIndex(([d]) => d >= dias);
  const b = ENCUADRES[fin < 0 ? ENCUADRES.length - 1 : fin];
  const a = fin > 0 ? ENCUADRES[fin - 1] : b;
  const avance = a === b ? 0 : (dias - a[0]) / (b[0] - a[0]);
  const [x, y, lado] = [1, 2, 3].map((i) => a[i] + (b[i] - a[i]) * avance);
  return [x - lado / 2, y - lado / 2, lado, lado].join(' ');
}
const porDias = new Map();
function elementosPara(dias) {
  if (!porDias.has(dias)) {
    const Encuadre = (props) => <Svg {...props} viewBox={encuadre(dias)} />;
    porDias.set(dias, { Svg: Encuadre, Group: Grupo, Path, Ellipse, Title: () => null });
  }
  return porDias.get(dias);
}

// Cada hoja lleva el mismo icono que la leyenda, en lugar del emoji del contenido.
function IconoHoja({ x, y, fill, children }) {
  const emocion = EMOCIONES_CHECKIN.find((e) => e.icono === children);
  if (!emocion) return null;
  return <Path d={TRAZOS[ICONOS_EMOCION[emocion.id]]} transform={`translate(${x - 19} ${y - 31}) scale(1.6)`}
    fill="none" stroke={fill} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
}

export const etiquetaRoble = (roble) => (roble?.dias
  ? `Roble · ${mesEnPalabras(roble.mes)} · ${diasRegistrados(roble.dias)}` : 'Roble · Bellota');

// Solo el dibujo. Quien lo usa añade el texto y las acciones.
function ArbolRoble({ roble, size, seleccionado, onSelect }) {
  return roble?.dias
    ? <Oak tree={roble.tree} size={size} elements={elementosPara(roble.dias)} LeafSymbol={IconoHoja} selected={seleccionado} onSelect={onSelect} small />
    : <View style={{ height: size, justifyContent: 'center' }}><BellotaRoble size={size * 0.72} /></View>;
}
export default memo(ArbolRoble);
