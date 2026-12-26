import SelectorTrato from '../components/SelectorTrato';
import { tratoElegido, OPCIONES_TRATO } from '../trato-personal';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Letra';
import { Boton, Chip, Pantalla, Subtitulo, Tarjeta, Texto, Titulo } from '../components/ui';
import { ESTILOS, FLORES, SLOTS } from '../content';
import { alternarEstilo, estilosDe } from '../preferencias';
import { horaTexto } from '../logic';
import { color } from '../theme';
import { version } from '../../package.json';
import BellotaRoble from '../components/BellotaRoble';

export default function Ajustes({
  perfil,
  nubeActiva,
  usuario,
  onAbrirCuenta,
  onCambiarPerfil,
  onCambiarRecordatorios,
  onBorrar,
  onVerProgreso,
}) {
  const [borradorTrato, setBorradorTrato] = useState(null);
  const [guardandoTrato, setGuardandoTrato] = useState(false);
  const [avisoTrato, setAvisoTrato] = useState('');
  const ocupadoTrato = useRef(false);
  const guardadoTrato = tratoElegido(perfil);
  const trato = borradorTrato ?? guardadoTrato;
  const guardarTrato = async () => {
    if (ocupadoTrato.current || !trato) return;
    ocupadoTrato.current = true; setGuardandoTrato(true); setAvisoTrato('');
    try {
      await onCambiarPerfil({ trato });
      setBorradorTrato(null); setAvisoTrato('Preferencia guardada.');
    } catch {
      setAvisoTrato('No pudimos guardar. Tu preferencia anterior se conserva. Puedes reintentar.');
    } finally { ocupadoTrato.current = false; setGuardandoTrato(false); }
  };
  const [confirmar, setConfirmar] = useState(false);
  const [errorBorrar, setErrorBorrar] = useState('');

  const [avisoEstilo, setAvisoEstilo] = useState('');
  const elegirEstilo = (id) => {
    const actuales = estilosDe(perfil);
    const { estilos, aviso } = alternarEstilo(actuales, id);
    setAvisoEstilo(aviso);
    if (estilos !== actuales) onCambiarPerfil({ estilos });
  };

  const mover = (id, minutos) => {
    onCambiarRecordatorios(
      perfil.recordatorios.map((r) => {
        if (r.id !== id) return r;
        const total = (r.h * 60 + r.m + minutos + 1440) % 1440;
        return { ...r, h: Math.floor(total / 60), m: total % 60 };
      })
    );
  };

  const alternar = (id) =>
    onCambiarRecordatorios(perfil.recordatorios.map((r) => (r.id === id ? { ...r, activo: !r.activo } : r)));

  return (
    <Pantalla>
      <Titulo style={{ marginBottom: 16 }}>Perfil</Titulo>
      {onVerProgreso ? <Boton titulo="Mi progreso" variante="suave" style={{ marginBottom: 16 }} onPress={onVerProgreso} /> : null}
      <Texto suave style={{ marginBottom: 16 }}>Hola, {perfil.nombre}. Aquí decides cómo te acompañamos.</Texto>

      <Tarjeta>
        <SelectorTrato valor={trato} onCambio={(valor) => { setBorradorTrato(valor); setAvisoTrato(''); }} disabled={guardandoTrato} />
        <Texto suave style={{ marginTop: 10 }}>Guardado: {OPCIONES_TRATO.find((o) => o.id === guardadoTrato)?.texto || 'Sin elegir · usamos lenguaje neutro'}</Texto>
        <Boton titulo={guardandoTrato ? 'Guardando…' : 'Guardar cambios'} onPress={guardarTrato}
          disabled={guardandoTrato || !trato || trato === guardadoTrato} style={{ marginTop: 12 }} />
        {avisoTrato ? <Texto accessibilityRole="alert">{avisoTrato}</Texto> : null}
      </Tarjeta>

      {nubeActiva ? (
        <Tarjeta>
          <Subtitulo>Mi cuenta</Subtitulo>
          {usuario ? (
            <>
              <Texto style={{ marginBottom: 4 }}>{usuario.email}</Texto>
              <Texto suave style={{ fontSize: 14, marginBottom: 12 }}>Tu progreso se guarda en la nube.</Texto>
              <Boton titulo="Administrar mi cuenta" variante="suave" onPress={onAbrirCuenta} />
            </>
          ) : (
            <>
              <Texto suave style={{ fontSize: 14, marginBottom: 12 }}>
                Hoy tu progreso vive solo en este teléfono. Si quieres, crea una cuenta para no perderlo.
              </Texto>
              <Boton titulo="Crear cuenta o iniciar sesión" variante="suave" onPress={onAbrirCuenta} />
            </>
          )}
        </Tarjeta>
      ) : null}

      <Tarjeta>
        <Subtitulo>Recordatorios</Subtitulo>
        <Texto suave style={{ fontSize: 14, marginBottom: 8 }}>
          Son invitaciones. Elige cuáles y a qué hora; apágalos cuando quieras.
        </Texto>
        {perfil.recordatorios.map((r) => {
          const slot = SLOTS.find((x) => x.id === r.id);
          return (
            <View key={r.id} style={s.recordatorio}>
              <Pressable
                onPress={() => alternar(r.id)}
                accessibilityRole="switch"
                accessibilityState={{ checked: r.activo }}
                style={[s.interruptor, r.activo && s.interruptorOn]}
              >
                <View style={[s.bola, r.activo && s.bolaOn]} />
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={s.recNombre}>{slot.nombre}</Text>
                <Text style={s.recDetalle}>{slot.titulo}</Text>
              </View>
              <Pressable onPress={() => mover(r.id, -30)} accessibilityRole="button" accessibilityLabel="30 minutos antes" hitSlop={5} style={s.paso}>
                <Text style={s.pasoTexto}>−</Text>
              </Pressable>
              <Text style={s.hora}>{horaTexto(r.h, r.m)}</Text>
              <Pressable onPress={() => mover(r.id, 30)} accessibilityRole="button" accessibilityLabel="30 minutos después" hitSlop={5} style={s.paso}>
                <Text style={s.pasoTexto}>+</Text>
              </Pressable>
            </View>
          );
        })}
      </Tarjeta>

      <Tarjeta>
        <Subtitulo>Estilo de frases</Subtitulo>
        <Texto suave style={{ fontSize: 14 }}>Elige uno o dos.</Texto>
        <View style={s.chips}>
          {ESTILOS.map((e) => (
            <Chip key={e.id} texto={e.texto} activo={estilosDe(perfil).includes(e.id)} multiple onPress={() => elegirEstilo(e.id)} />
          ))}
        </View>
        {avisoEstilo ? <Texto accessibilityRole="alert">{avisoEstilo}</Texto> : null}
      </Tarjeta>

      <Tarjeta>
        <Subtitulo>{perfil.flor === 'roble' ? 'Mi árbol' : 'Mi flor'}</Subtitulo>
        {perfil.flor === 'roble' ? (
          <>
            <BellotaRoble size={140} etiqueta />
            <Texto suave>Tu roble empieza como una bellota.</Texto>
          </>
        ) : (
        <View style={s.chips}>
          {FLORES.map((f) => (
            <Chip key={f.id} texto={`${f.final} ${f.nombre}`} activo={perfil.flor === f.id} onPress={() => onCambiarPerfil({ flor: f.id })} />
          ))}
        </View>
        )}
      </Tarjeta>

      <Tarjeta>
        <Subtitulo>Tus datos</Subtitulo>
        <Texto suave style={{ fontSize: 14, marginBottom: 12 }}>
          Todo se guarda solo en este teléfono. No guardamos peso, medidas, fotos ni calorías.
        </Texto>
        {confirmar ? (
          <>
            <Texto style={{ marginBottom: 10 }}>
              Al borrar tus datos se borrará también tu progreso dentro de la app, eso incluye tus check-in y anotaciones.
            </Texto>
            <Texto style={{ marginBottom: 16 }}>
              {usuario ? 'También se borrará la copia en la nube y se cerrará tu sesión. ' : ''}Esto no se puede deshacer.
            </Texto>
            {errorBorrar ? <Texto style={{ color: color.error, marginBottom: 10 }}>{errorBorrar}</Texto> : null}
            <Boton
              titulo="Sí, borrar"
              onPress={async () => {
                setErrorBorrar('');
                try {
                  await onBorrar();
                } catch {
                  setErrorBorrar('No pudimos borrar tu copia en la nube (¿sin conexión?). No se borró nada. Inténtalo con internet.');
                }
              }}
            />
            <Boton titulo="No borrar" variante="suave" style={{ marginTop: 12 }} onPress={() => { setConfirmar(false); setErrorBorrar(''); }} />
          </>
        ) : (
          <Boton titulo="Borrar todos mis datos" variante="suave" onPress={() => setConfirmar(true)} />
        )}
      </Tarjeta>

      <Texto suave style={s.aviso}>
        Amía no diagnostica ni reemplaza la atención de un profesional. Si estás en crisis, contacta a un
        profesional de salud o a los servicios de emergencia de tu país.
      </Texto>

      <Texto suave style={s.version} testID="version-app">Amía · versión {version}</Texto>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  recordatorio: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 },
  recNombre: { fontSize: 16, fontWeight: '600', color: color.texto },
  recDetalle: { fontSize: 13, color: color.suave },
  hora: { fontSize: 16, fontWeight: '600', color: color.texto, minWidth: 48, textAlign: 'center' },
  paso: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: color.seleccion,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasoTexto: { fontSize: 20, color: color.texto, fontWeight: '700', lineHeight: 22 },
  interruptor: { width: 46, height: 28, borderRadius: 14, backgroundColor: color.contorno, padding: 3, justifyContent: 'center' },
  interruptorOn: { backgroundColor: color.texto },
  bola: { width: 22, height: 22, borderRadius: 11, backgroundColor: color.tarjeta },
  bolaOn: { alignSelf: 'flex-end' },
  aviso: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  version: { fontSize: 12, textAlign: 'center', marginTop: 16, marginBottom: 8 },
});
