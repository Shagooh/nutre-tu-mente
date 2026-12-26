import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Letra';
import { Boton, Pantalla, Subtitulo, Tarjeta, Texto, Titulo } from '../components/ui';
import { LECCIONES, OBJETIVOS } from '../content';
import { TITULO } from '../letra';
import { color } from '../theme';

export default function Lecciones({ datos, abrirId, onLeida, onAbrir, onVolver }) {

  const objetivo = OBJETIVOS.find((o) => o.id === datos.perfil.objetivo);
  const orden = [...LECCIONES].sort((a, b) => (b.id === objetivo?.leccion) - (a.id === objetivo?.leccion));

  if (abrirId) {
    const l = LECCIONES.find((x) => x.id === abrirId);
    if (!l) return <Pantalla edges={['top', 'bottom']}><Titulo>No encontramos esta lección</Titulo><Boton titulo="Volver a Aprende" onPress={onVolver} /></Pantalla>;
    const leida = datos.lecciones.includes(l.id);
    return (
      <Pantalla edges={['top', 'bottom']}>
        <Pressable onPress={onVolver} accessibilityRole="button" style={{ marginBottom: 12 }}>
          <Text style={s.volver}>‹ Aprende</Text>
        </Pressable>
        <Text style={s.tema}>{l.tema} · {l.minutos} min</Text>
        <Titulo>{l.titulo}</Titulo>
        <View style={{ marginTop: 10 }}>
          {l.parrafos.map((p, i) => (
            <Texto key={i} style={{ marginBottom: 14 }}>{p}</Texto>
          ))}
        </View>
        <Tarjeta tono="cielo">
          <Subtitulo>Para practicar</Subtitulo>
          <Texto>{l.ejercicio}</Texto>
        </Tarjeta>
        {leida ? (
          <Texto style={{ textAlign: 'center', color: color.texto, fontWeight: '600' }}>Leída ✓</Texto>
        ) : (
          <Boton titulo="Marcar como leída" onPress={() => onLeida(l.id)} />
        )}
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Titulo>Aprende</Titulo>
      <Texto suave style={{ marginBottom: 16 }}>¿Qué quieres trabajar hoy? Elige a tu ritmo.</Texto>
      {orden.map((l) => {
        const leida = datos.lecciones.includes(l.id);
        const sugerida = l.id === objetivo?.leccion && !leida;
        return (
          <Pressable key={l.id} onPress={() => onAbrir(l.id)} accessibilityRole="button">
            <Tarjeta flota tono={sugerida ? 'cielo' : undefined}>
              <Text style={s.tema}>{l.tema} · {l.minutos} min</Text>
              <Text style={s.titulo}>{l.titulo}</Text>
              {sugerida ? <Texto suave style={s.nota}>Pensada para lo que quieres lograr</Texto> : null}
              {leida ? <Texto style={[s.nota, { color: color.texto }]}>Leída ✓</Texto> : null}
            </Tarjeta>
          </Pressable>
        );
      })}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  volver: { color: color.texto, fontSize: 16, fontWeight: '600' },
  tema: { fontSize: 14, color: color.suave, marginBottom: 4 },
  titulo: { fontSize: 20, lineHeight: 26, fontFamily: TITULO, fontWeight: '700', color: color.texto },
  nota: { fontSize: 14, marginTop: 4 },
});
