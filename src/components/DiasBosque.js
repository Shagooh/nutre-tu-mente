import { Fragment, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View } from 'react-native';
import { ANIMOS, NECESIDADES } from '../content';
import { EMOCIONES_CHECKIN, INTENSIDADES_CHECKIN, necesidadCheckin } from '../content/checkin';
import { diaDelBosque } from '../contrato-bosque';
import { diaEnPalabras } from '../fechas';
import { color } from '../theme';
import { useTrato } from '../useTrato';
import CuidadoCheckin from './CuidadoCheckin';
import Icono from './Icono';
import IconoEmocion from './IconoEmocion';
import { Text } from './Letra';
import { Subtitulo, Tarjeta, Texto } from './ui';

const ANCHO = 50;
const SEPARACION = 4;
const estadoDe = (h) => `${h.provisional ? 'Fecha provisional' : 'Fecha confirmada'} · ${h.sincronizada ? 'Sincronizado' : 'Solo en este teléfono'}`;

// Los días con registro van seguidos: no se dibuja nada por los días sin registro.
export default function DiasBosque({ hojas, checkins, fecha, onElegir, onAbrirCuidado }) {
  const t = useTrato();
  const [ancho, setAncho] = useState(0);
  const porFila = Math.max(1, Math.floor((ancho + SEPARACION) / (ANCHO + SEPARACION)));
  const elegida = hojas.findIndex((h) => h.fecha === fecha);
  // El detalle se abre bajo la fila del día tocado, para que se vea sin buscarlo.
  const trasIndice = elegida < 0 ? -1 : Math.min(hojas.length, (Math.floor(elegida / porFila) + 1) * porFila) - 1;

  const elegir = (h, abierta) => {
    onElegir(abierta ? null : h.fecha);
    // Android lo anuncia con la región activa del detalle.
    if (!abierta && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`Registro del ${diaEnPalabras(h.fecha)}`);
  };

  return <View style={s.dias} onLayout={({ nativeEvent }) => setAncho(nativeEvent.layout.width)}>
    {hojas.map((h, i) => {
      const abierta = i === elegida;
      const emocion = EMOCIONES_CHECKIN.find((e) => e.id === h.emocion);
      return <Fragment key={h.fecha}>
        <Pressable accessibilityRole="button"
          accessibilityLabel={`${diaEnPalabras(h.fecha)} · ${t(emocion?.texto) || 'Registro histórico'} · ${estadoDe(h)}`}
          accessibilityState={{ expanded: abierta, selected: abierta }} accessibilityHint="Muestra el registro de este día."
          onPress={() => elegir(h, abierta)} style={[s.dia, abierta && s.elegido]}>
          {emocion ? <IconoEmocion id={emocion.id} size={40} />
            : <View style={s.historico}><Icono nombre="arbol" size={22} /></View>}
          <Text style={[s.numero, abierta && { fontWeight: '700' }]}>{Number(h.fecha.slice(8))}</Text>
        </Pressable>
        {i === trasIndice ? <DetalleDia hoja={hojas[elegida]} onAbrirCuidado={onAbrirCuidado}
          registros={checkins.filter((c) => diaDelBosque(c) === fecha)} /> : null}
      </Fragment>;
    })}
  </View>;
}

function DetalleDia({ hoja, registros, onAbrirCuidado }) {
  const t = useTrato();
  const elegido = registros.find((c) => c.id === hoja.registroId);
  const emocion = EMOCIONES_CHECKIN.find((e) => e.id === hoja.emocion);
  return <View style={s.detalle}>
    <Tarjeta style={{ marginBottom: elegido ? 16 : 0 }}>
      <View accessible accessibilityLiveRegion="polite">
        <Subtitulo>{diaEnPalabras(hoja.fecha)}</Subtitulo>
        {elegido ? <>
          <Texto>Emoción: {t(emocion?.texto)} · Intensidad: {INTENSIDADES_CHECKIN.find((i) => i.valor === hoja.intensidad)?.texto}</Texto>
          <Texto>Necesidad: {necesidadCheckin(hoja.necesidad)?.texto}</Texto>
          {elegido.necesidadTexto ? <Texto>Lo que necesitabas: {elegido.necesidadTexto}</Texto> : null}
          {elegido.cuidado ? <Texto>Cuidado que escribiste: {elegido.cuidado}</Texto> : null}
        </> : registros.map((c) => {
          const animo = ANIMOS.find((a) => a.valor === c.animo);
          return <View key={c.id}>
            <Texto>Ánimo original: {c.animo}{animo ? ' · ' + animo.texto : ''}</Texto>
            {(c.necesidades || []).map((id) => <Texto key={id}>{NECESIDADES.find((n) => n.id === id)?.texto || id}</Texto>)}
            {c.cuidado ? <Texto>Cuidado que escribiste: {c.cuidado}</Texto> : null}
          </View>;
        })}
        <Texto suave style={s.estado}>{estadoDe(hoja)}</Texto>
      </View>
    </Tarjeta>
    {elegido ? <CuidadoCheckin registro={elegido} onAbrirCuidado={onAbrirCuidado} /> : null}
  </View>;
}

const s = StyleSheet.create({
  dias: { flexDirection: 'row', flexWrap: 'wrap', gap: SEPARACION },
  dia: { width: ANCHO, minHeight: 72, alignItems: 'center', gap: 2, paddingTop: 3, paddingBottom: 5, borderRadius: 25, borderWidth: 2, borderColor: 'transparent' },
  elegido: { borderColor: color.texto, backgroundColor: color.seleccion },
  historico: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: color.contorno, backgroundColor: color.tarjeta, alignItems: 'center', justifyContent: 'center' },
  numero: { color: color.texto, fontSize: 14 },
  detalle: { width: '100%', marginVertical: 8 },
  estado: { fontSize: 14, marginTop: 8 },
});
