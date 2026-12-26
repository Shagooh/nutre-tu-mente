import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { diasRegistrados, mesEnPalabras } from '../fechas';
import { proyectarRoble } from '../roble-mensual';
import { color } from '../theme';
import { useHoyBosque } from '../useHoyBosque';
import ArbolRoble from './ArbolRoble';
import { Fila } from './ui';

function AccesoBosque({ bosqueId, checkins, onPress }) {
  const hoy = useHoyBosque();
  const roble = useMemo(() => proyectarRoble(bosqueId, checkins, hoy), [bosqueId, checkins, hoy]);
  const detalle = roble?.dias ? `${mesEnPalabras(hoy).split(' ')[0]} · ${diasRegistrados(roble.dias)}` : 'Tu roble empieza como una bellota.';
  return <Fila titulo="Mi bosque" detalle={detalle} onPress={onPress} imagen={<View aria-hidden style={s.marco}>
    <ArbolRoble roble={roble} size={74} />
  </View>} />;
}
export default memo(AccesoBosque);

const s = StyleSheet.create({
  marco: { width: 76, height: 76, borderRadius: 20, backgroundColor: color.tarjeta, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', pointerEvents: 'none' },
});
