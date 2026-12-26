import { memo, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { CALENDARIO_BOSQUE } from '../content/calendario-bosque';
import { diaDelBosque } from '../contrato-bosque';
import { diasRegistrados, mesEnPalabras } from '../fechas';
import { proyectarRoble } from '../roble-mensual';
import { useHoyBosque } from '../useHoyBosque';
import ArbolRoble, { etiquetaRoble } from './ArbolRoble';
import DiasBosque from './DiasBosque';
import { LeyendaEmociones, ResumenEmociones } from './EmocionesBosque';
import { Chip, Texto } from './ui';

const vacios = [];

// Contenido de Mi bosque: árbol, días registrados, resumen y leyenda del mes elegido.
function RobleMensual({ bosqueId, checkins = vacios, onAbrirCuidado }) {
  const hoy = useHoyBosque();
  const { width } = useWindowDimensions();
  const [mesElegido, setMesElegido] = useState(null);
  const [fecha, setFecha] = useState(null);
  const actual = hoy.slice(0, 7);
  const mes = mesElegido || actual;
  const roble = useMemo(() => proyectarRoble(bosqueId, checkins, mes + '-01'), [bosqueId, checkins, mes]);
  const meses = useMemo(() => [...new Set([actual, ...checkins.map(diaDelBosque).filter(Boolean).map((d) => d.slice(0, 7))])].sort().reverse(), [actual, checkins]);
  const hojas = roble?.hojas || vacios;

  return <View>
    <Texto suave>{mesEnPalabras(mes)}{hojas.length ? ' · ' + diasRegistrados(hojas.length) : ''}</Texto>
    {meses.length > 1 ? <View style={s.meses}>
      {meses.map((m) => <Chip key={m} texto={mesEnPalabras(m)} activo={mes === m} onPress={() => { setMesElegido(m); setFecha(null); }} />)}
    </View> : null}
    <View style={s.arbol} accessible accessibilityRole="image" accessibilityLabel={etiquetaRoble(roble)}
      accessibilityHint={hojas.length ? 'Consulta cada día en la lista que sigue.' : undefined}>
      <ArbolRoble roble={roble} size={Math.min(340, width - 48)} seleccionado={hojas.findIndex((h) => h.fecha === fecha) + 1}
        onSelect={(dia) => setFecha(hojas[dia - 1].fecha)} />
    </View>
    {hojas.length
      ? <DiasBosque hojas={hojas} checkins={checkins} fecha={fecha} onElegir={setFecha} onAbrirCuidado={onAbrirCuidado} />
      : <Texto style={{ textAlign: 'center' }}>Este mes aún no tiene registros.</Texto>}
    {hojas.length ? <ResumenEmociones mes={mes} resumen={roble.resumen} /> : null}
    <LeyendaEmociones />
    <Texto suave style={s.fechas}>{CALENDARIO_BOSQUE.explicacion} Información de fechas · texto en revisión.</Texto>
  </View>;
}
export default memo(RobleMensual);

const s = StyleSheet.create({
  meses: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  arbol: { alignItems: 'center', marginVertical: 12 },
  fechas: { fontSize: 14, lineHeight: 20, marginTop: 28 },
});
