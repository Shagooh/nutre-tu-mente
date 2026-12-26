import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { Oak } from '../../roble/OakScene';
import { proyectarRoble } from '../roble-mensual';
import { color } from '../theme';
import { useHoyBosque } from '../useHoyBosque';
import BellotaRoble from './BellotaRoble';
import { elementos } from './RobleMensual';
import { Fila } from './ui';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
// Encuadre que deja fuera el margen vacío del dibujo completo.
const deCerca = { ...elementos, Svg: (props) => <Svg {...props} viewBox="180 200 664 664" /> };

function AccesoBosque({ bosqueId, checkins, onPress }) {
  const hoy = useHoyBosque();
  const roble = useMemo(() => proyectarRoble(bosqueId, checkins, hoy), [bosqueId, checkins, hoy]);
  const dias = roble?.dias || 0;
  const detalle = dias ? `${MESES[Number(hoy.slice(5, 7)) - 1]} · ${dias} ${dias === 1 ? 'día registrado' : 'días registrados'}` : 'Tu roble empieza como una bellota.';
  return <Fila titulo="Mi bosque" detalle={detalle} onPress={onPress} imagen={<View aria-hidden style={s.marco}>
    {dias ? <Oak tree={roble.tree} size={70} elements={deCerca} LeafSymbol={SvgText} small /> : <BellotaRoble size={64} />}
  </View>} />;
}
export default memo(AccesoBosque);

const s = StyleSheet.create({
  marco: { width: 76, height: 76, borderRadius: 20, backgroundColor: color.tarjeta, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', pointerEvents: 'none' },
});
