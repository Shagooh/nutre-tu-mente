import { useTrato } from '../useTrato';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Abrazo, { altoAbrazo } from '../components/Abrazo';
import AccesoBosque from '../components/AccesoBosque';
import { Text } from '../components/Letra';
import LogoAmia from '../components/LogoAmia';
import { relojBosque } from '../reloj-bosque';
import { diaDelBosque } from '../contrato-bosque';
import Planta from '../components/Planta';
import { Boton, Fila, Subtitulo, Tarjeta, Texto, Titulo } from '../components/ui';
import { LECCIONES, OBJETIVOS } from '../content';
import { cuestasUltimaSemana, fraseDelDia, puntos, saludo } from '../logic';
import { estilosDe } from '../preferencias';
import { color } from '../theme';

const SOLAPE = 28; // Lo que la hoja clara sube sobre la bienvenida.

export default function Hoy({ datos, vuelve, nubeActiva, usuario, onCerrarVuelve, onAbrir, onIrALecciones }) {
  const t = useTrato(datos.perfil);
  const { top } = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const [finBoton, setFinBoton] = useState(Infinity);
  const [flotante, setFlotante] = useState(false);
  const diametro = Math.min(Math.max(160, 160 * fontScale), Math.max(160, width - 48));
  const anchoAbrazo = Math.min((328 * diametro) / 160, width - 62);
  // Con poco espacio o letra ampliada, la nota baja de los brazos para no pisar el trazo.
  const notaDentro = fontScale <= 1.15 && anchoAbrazo >= 300;
  const { perfil } = datos;
  // "tú" es lo que se guarda cuando no indicó un nombre.
  const nombrePropio = perfil.nombre && perfil.nombre !== 'tú' ? perfil.nombre : '';
  const hoy = relojBosque.hoy();
  const hechoHoy = datos.checkins.some((c) => diaDelBosque(c) === hoy);
  const objetivo = OBJETIVOS.find((o) => o.id === perfil.objetivo);
  const sugerida = LECCIONES.find((l) => l.id === objetivo?.leccion && !datos.lecciones.includes(l.id))
    || LECCIONES.find((l) => !datos.lecciones.includes(l.id));
  const muchasVeces = cuestasUltimaSemana(datos) >= 5;
  const nota = <Texto style={[s.nota, notaDentro && [s.notaDentro, { top: altoAbrazo(anchoAbrazo) * 0.63 }]]}>{t('Respiramos juntas, sin juicio.')}</Texto>;

  return (
    <View style={s.pantalla}>
      <ScrollView scrollEventThrottle={32} contentContainerStyle={s.contenido}
        onScroll={({ nativeEvent }) => setFlotante(nativeEvent.contentOffset.y > finBoton)}>
        <View style={[s.bienvenida, { paddingTop: top + 12 }]}>
          <LogoAmia size={72} style={s.logo} />
          <Titulo style={s.saludo}>{saludo()}, {perfil.nombre}</Titulo>
          <Texto suave>“{fraseDelDia(estilosDe(perfil))}”</Texto>

          {vuelve ? (
            <Tarjeta style={s.vuelve}>
              <Texto style={{ fontWeight: '600' }}>Me alegra que hayas vuelto{nombrePropio ? `, ${nombrePropio}` : ''}. ¿Cómo te va hoy?</Texto>
              <Boton titulo="Hacer check-in" onPress={() => { onCerrarVuelve(); onAbrir('checkin'); }} style={s.irCheckin} />
              <Pressable onPress={onCerrarVuelve} accessibilityRole="button" style={s.cerrar}>
                <Text style={s.cerrarTexto}>Ahora no</Text>
              </Pressable>
            </Tarjeta>
          ) : null}

          {/* Cuando aparece el flotante, este deja de anunciarse para no repetir el mismo botón. */}
          <View aria-hidden={flotante} style={s.cabeza}
            onLayout={({ nativeEvent: { layout } }) => setFinBoton(layout.y + layout.height * 0.6)}>
            <Boton titulo="Me está costando" variante="apoyo" onPress={() => onAbrir('cuesta')} focusable={!flotante}
              style={[s.circulo, { width: diametro, height: diametro }]} />
          </View>
          <View style={[s.brazos, notaDentro && { height: altoAbrazo(anchoAbrazo) * 0.63 + 36 + 8 + SOLAPE }]}>
            <Abrazo ancho={anchoAbrazo} />
            {notaDentro ? nota : null}
          </View>
          {notaDentro ? null : <View style={{ paddingBottom: SOLAPE + 16 }}>{nota}</View>}
        </View>

        <View style={s.hoja}>
          <Subtitulo>Check-in</Subtitulo>
          {hechoHoy ? (
            <>
              <Texto>Hoy ya te escuchaste 🌿 Gracias por detenerte.</Texto>
              <Boton titulo="Hacer otro" variante="suave" onPress={() => onAbrir('checkin')} style={s.accion} />
            </>
          ) : (
            <>
              <Texto suave>¿Cómo estoy? ¿Qué necesito? ¿Cómo me puedo cuidar ahora?</Texto>
              <Boton titulo="¿Cómo estás hoy?" onPress={() => onAbrir('checkin')} style={s.accion} />
            </>
          )}

          {muchasVeces ? (
            <Tarjeta tono="cielo">
              <Texto style={{ fontWeight: '600' }}>Esta semana ha sido intensa 🤍</Texto>
              <Texto>
                Has usado "Me está costando" varias veces. Hacerlo habla de que te estás cuidando. Si sientes que es
                demasiado, hablarlo con tu nutricionista o con un profesional puede acompañarte mejor.
              </Texto>
            </Tarjeta>
          ) : null}

          {perfil.flor === 'roble'
            ? <AccesoBosque bosqueId={datos.bosqueId || datos.cuentaUid} checkins={datos.checkins} onPress={() => onAbrir('bosque')} />
            : <Planta flor={perfil.flor} pts={puntos(datos)} />}
          <Fila titulo="Pausa de 1 minuto" onPress={() => onAbrir('pausa')} />
          {sugerida ? (
            <Fila titulo={sugerida.titulo} detalle={`${sugerida.tema} · ${sugerida.minutos} min`} onPress={() => onIrALecciones(sugerida.id)} />
          ) : null}
          {nubeActiva && !usuario ? (
            <Fila titulo="Crear cuenta (opcional)" onPress={() => onAbrir('cuenta')}
              detalle="Tu progreso hoy vive solo en este teléfono. Si quieres, crea una cuenta para no perderlo si lo cambias." />
          ) : null}

          <Texto suave style={s.aviso}>Amía no reemplaza la atención profesional.</Texto>
        </View>
      </ScrollView>
      {flotante ? (
        <View style={s.flotante}><Boton titulo="Me está costando" variante="apoyo" onPress={() => onAbrir('cuesta')} /></View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: color.fondo },
  contenido: { flexGrow: 1 },
  bienvenida: { backgroundColor: color.seleccion, paddingHorizontal: 24 },
  logo: { alignSelf: 'flex-start', marginLeft: -14, marginBottom: 6 },
  saludo: { marginBottom: 6 },
  irCheckin: { marginTop: 12, marginBottom: 4 },
  vuelve: { marginTop: 16, marginBottom: 0 },
  cerrar: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  cerrarTexto: { color: color.texto, fontWeight: '700', fontSize: 16 },
  cabeza: { alignSelf: 'center', marginTop: 28, zIndex: 1 },
  circulo: { padding: 20 },
  brazos: { alignSelf: 'center', marginTop: -11 },
  nota: { textAlign: 'center', fontSize: 14, lineHeight: 18 },
  notaDentro: { position: 'absolute', alignSelf: 'center', width: 140 },
  // Reserva el alto del botón flotante para que no tape la última línea.
  hoja: { flexGrow: 1, backgroundColor: color.fondo, borderTopLeftRadius: SOLAPE, borderTopRightRadius: SOLAPE, marginTop: -SOLAPE, padding: 24, paddingBottom: 104 },
  accion: { marginTop: 16, marginBottom: 24 },
  aviso: { textAlign: 'center', fontSize: 14, marginTop: 16 },
  flotante: { position: 'absolute', left: 24, right: 24, bottom: 16 },
});
