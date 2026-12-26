import { StyleSheet, View } from 'react-native';
import { EMOCIONES_CHECKIN } from '../content/checkin';
import { nombreMes } from '../fechas';
import { useTrato } from '../useTrato';
import IconoEmocion from './IconoEmocion';
import { Subtitulo, Texto } from './ui';

const textoDe = (id) => EMOCIONES_CHECKIN.find((e) => e.id === id).texto;

export function ResumenEmociones({ mes, resumen }) {
  const t = useTrato();
  return <View style={s.seccion}>
    <Subtitulo>Emociones de {nombreMes(mes)}</Subtitulo>
    {resumen.length ? resumen.map((r) => <View key={r.emocion} style={s.linea}>
      <IconoEmocion id={r.emocion} size={32} />
      <Texto style={s.texto}>{t(textoDe(r.emocion))} · {r.dias} {r.dias === 1 ? 'día' : 'días'}</Texto>
    </View>) : <Texto>Este mes aún no tiene emociones registradas. Los registros históricos conservan su ánimo original.</Texto>}
  </View>;
}

export function LeyendaEmociones() {
  const t = useTrato();
  return <View style={s.seccion}>
    <Subtitulo>Colores e iconos</Subtitulo>
    <Texto suave style={s.aviso}>Colores e iconos provisionales · en revisión clínica</Texto>
    <View style={s.leyenda}>
      {EMOCIONES_CHECKIN.map((e) => <View key={e.id} accessible accessibilityLabel={`${t(e.texto)} · ${e.color}`} style={[s.linea, s.mitad]}>
        <IconoEmocion id={e.id} size={36} />
        <Texto style={s.texto}>{t(e.texto)}</Texto>
      </View>)}
    </View>
  </View>;
}

const s = StyleSheet.create({
  seccion: { marginTop: 28 },
  aviso: { fontSize: 14, lineHeight: 20 },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, marginTop: 6 },
  linea: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  mitad: { flexBasis: 130, flexGrow: 1 },
  texto: { flexShrink: 1, lineHeight: 20 },
});
