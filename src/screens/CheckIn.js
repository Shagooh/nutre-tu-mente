import { useTrato } from '../useTrato';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../components/Letra';
import { Boton, Pantalla, Subtitulo, Texto, Titulo } from '../components/ui';
import { EMOCIONES_CHECKIN, INTENSIDADES_CHECKIN, NECESIDADES_CHECKIN } from '../content/checkin';
import { relojBosque } from '../reloj-bosque';
import { nuevoId } from '../fusion';
import { validarCalendario } from '../contrato-bosque';
import { color, sombra } from '../theme';
import CuidadoCheckin from '../components/CuidadoCheckin';
import IconoEmocion from '../components/IconoEmocion';

const PASOS = ['¿Cómo estoy?', '¿Qué necesito?', '¿Cómo me puedo cuidar ahora?'];

function Eleccion({ texto, activa, onPress, icono, style }) {
  return <Pressable accessibilityRole="radio" accessibilityLabel={texto} accessibilityState={{ checked: activa }} aria-checked={activa}
    onPress={onPress} style={[s.eleccion, activa && s.elegida, style]}>
    {icono}
    <Text style={[s.etiqueta, activa && { fontWeight: '700' }]}>{texto}</Text>
  </Pressable>;
}

// `enfocada` evita que Atrás en Android cambie de paso mientras hay otra pantalla encima.
export default function CheckIn({ onGuardar, onCerrar, onAbrirCuidado, enfocada = true }) {
  const t = useTrato();
  const [paso, setPaso] = useState(0);
  const [emocion, setEmocion] = useState(null);
  const [intensidad, setIntensidad] = useState(null);
  const [necesidad, setNecesidad] = useState(null);
  const [cuidado, setCuidado] = useState('');
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const captura = useRef(null);
  const ocupado = useRef(false);
  const puedeSeguir = paso === 0 ? Boolean(emocion && intensidad) : Boolean(necesidad);

  const ir = (destino) => {
    if (ocupado.current) return;
    setError('');
    setPaso(destino);
    AccessibilityInfo.announceForAccessibility(`Paso ${destino + 1} de ${PASOS.length}. ${PASOS[destino]}`);
  };
  const atras = () => { if (paso) ir(paso - 1); else onCerrar(); };

  const retroceder = useEffectEvent(() => {
    if (ocupado.current) return true; // Espera el resultado del guardado.
    if (listo || !paso) return false; // La navegación cierra la pantalla.
    atras();
    return true;
  });
  useEffect(() => {
    if (Platform.OS !== 'android' || !enfocada) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => retroceder());
    return () => sub.remove();
  }, [enfocada]);

  const guardar = async () => {
    if (ocupado.current || listo) return;
    ocupado.current = true;
    setGuardando(true);
    setError('');
    try {
      // Fecha e identidad estables incluso si el primer intento de disco falla.
      captura.current ??= { ...relojBosque.capturar(), id: nuevoId() };
      const registro = { ...captura.current, schemaVersion: 2, emocion, intensidad, necesidad, cuidado: cuidado.trim() };
      if (!validarCalendario(registro)) throw new Error('storage/invalid');
      await onGuardar(registro);
      setListo(true);
    } catch {
      setError('No pudimos guardar. Tus respuestas siguen aquí. Intenta otra vez.');
    } finally { ocupado.current = false; setGuardando(false); }
  };

  if (listo) return (
    <Pantalla key="listo" edges={['top', 'bottom']}>
      <IconoEmocion id={emocion} size={96} style={s.hero} />
      <Titulo style={{ textAlign: 'center' }}>Gracias por mirarte hoy.</Titulo>
      <Texto style={{ textAlign: 'center', marginBottom: 24 }}>Tu registro está guardado.</Texto>
      <CuidadoCheckin registro={{ emocion, necesidad, intensidad }} onAbrirCuidado={onAbrirCuidado} soloAccesos />
      <Boton titulo="Volver" onPress={onCerrar} style={{ marginTop: 'auto' }} />
    </Pantalla>
  );

  // La clave por paso empieza cada pregunta desde arriba.
  return (
    <Pantalla key={paso} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flexGrow: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.cabecera}>
          <Pressable onPress={atras} disabled={guardando} accessibilityRole="button" style={s.volver}>
            <Text style={s.volverTexto}>{paso ? '‹ Atrás' : '‹ Cerrar'}</Text>
          </Pressable>
          <Text style={s.contador} accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>{paso + 1} de {PASOS.length}</Text>
        </View>
        <Titulo>{PASOS[paso]}</Titulo>

        {paso === 0 ? <>
          <View accessibilityRole="radiogroup" accessibilityLabel={PASOS[0]} style={s.emociones}>
            {EMOCIONES_CHECKIN.map((e) => <Eleccion key={e.id} texto={t(e.texto)} activa={emocion === e.id} onPress={() => setEmocion(e.id)}
              icono={<IconoEmocion id={e.id} />} style={s.emocion} />)}
          </View>
          <Subtitulo style={{ marginTop: 22 }}>¿Con qué intensidad?</Subtitulo>
          <View accessibilityRole="radiogroup" accessibilityLabel="¿Con qué intensidad?" style={s.intensidades}>
            {INTENSIDADES_CHECKIN.map((i) => <Eleccion key={i.valor} texto={i.texto} activa={intensidad === i.valor}
              onPress={() => setIntensidad(i.valor)} style={s.intensidad} />)}
          </View>
        </> : null}

        {paso === 1 ? <>
          <Texto suave>Elige una opción.</Texto>
          <View accessibilityRole="radiogroup" accessibilityLabel={PASOS[1]} style={s.necesidades}>
            {NECESIDADES_CHECKIN.map((n) => <Eleccion key={n.id} texto={n.texto} activa={necesidad === n.id} onPress={() => setNecesidad(n.id)} />)}
          </View>
        </> : null}

        {paso === 2 ? <>
          <CuidadoCheckin registro={{ emocion, necesidad, intensidad }} onAbrirCuidado={guardando ? undefined : onAbrirCuidado} />
          <TextInput accessibilityLabel="Cómo me puedo cuidar ahora, opcional" style={s.input}
            value={cuidado} onChangeText={setCuidado} editable={!guardando}
            placeholder="Si quieres, escríbelo aquí (opcional)" placeholderTextColor={color.suave}
            multiline maxLength={280} />
          {error ? <Texto accessibilityRole="alert" style={{ marginTop: 12 }}>{error}</Texto> : null}
        </> : null}

        <View style={s.fin}>
          {paso === 0 ? <Texto suave style={s.aviso}>Contenido y colores provisionales · en revisión clínica</Texto> : null}
          {paso < 2
            ? <Boton titulo="Siguiente" onPress={() => ir(paso + 1)} disabled={!puedeSeguir} />
            : <Boton titulo={guardando ? 'Guardando…' : 'Guardar'} onPress={guardar} disabled={guardando} />}
        </View>
      </KeyboardAvoidingView>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  hero: { alignSelf: 'center', marginTop: 40, marginBottom: 24 },
  cabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -8, marginBottom: 8 },
  volver: { minHeight: 44, justifyContent: 'center' },
  volverTexto: { color: color.texto, fontSize: 16, fontWeight: '600' },
  contador: { color: color.suave, fontSize: 15 },
  eleccion: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingVertical: 8, paddingHorizontal: 20, borderRadius: 30, borderWidth: 2, borderColor: color.tarjeta, backgroundColor: color.tarjeta, ...sombra },
  elegida: { borderColor: color.texto, backgroundColor: color.seleccion },
  etiqueta: { flexShrink: 1, fontSize: 16, lineHeight: 20, color: color.texto },
  emociones: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  emocion: { flexBasis: 150, flexGrow: 1, minHeight: 60, paddingVertical: 5, paddingLeft: 5, paddingRight: 10 },
  intensidades: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  intensidad: { flexGrow: 1, flexBasis: 84, justifyContent: 'center', paddingHorizontal: 12 },
  necesidades: { gap: 10, marginTop: 14 },
  input: { backgroundColor: color.tarjeta, borderWidth: 1.5, borderColor: color.contorno, borderRadius: 20, padding: 16, minHeight: 110, fontSize: 16, color: color.texto, textAlignVertical: 'top' },
  fin: { marginTop: 'auto', paddingTop: 24 },
  aviso: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
});
