import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Icono from '../../components/Icono';
import { Pantalla, Subtitulo, Texto, Titulo } from '../../components/ui';
import { color, sombra } from '../../theme';
import { useTrato } from '../../useTrato';

// Solo herramientas que ya existen.
const HERRAMIENTAS = [
  { href: '/me-esta-costando', titulo: 'Me está costando', detalle: 'Respiramos juntas, sin juicio.', icono: 'corazon', fondo: color.apoyo },
  { href: '/respira', titulo: 'Pausa de 1 minuto', detalle: 'Solo respirar. Nada más que hacer.', icono: 'espiral', fondo: color.seleccion },
  { href: '/check-in', titulo: 'Hacer mi check-in', detalle: '¿Cómo estoy? ¿Qué necesito? ¿Cómo me puedo cuidar ahora?', icono: 'sol', fondo: color.accion },
];

export default function HerramientasRoute() {
  const t = useTrato();
  return <Pantalla contentStyle={s.pantalla}>
    <View><Titulo>Herramientas</Titulo><Texto suave>Elige lo que necesitas ahora.</Texto></View>
    {HERRAMIENTAS.map((h) => <Pressable key={h.href} accessibilityRole="button" onPress={() => router.push(h.href)}
      style={({ pressed }) => [s.tarjeta, { backgroundColor: h.fondo, opacity: pressed ? 0.85 : 1 }]}>
      <Icono nombre={h.icono} size={48} grosor={1.4} style={s.icono} />
      <View><Subtitulo style={s.titulo}>{h.titulo}</Subtitulo><Texto>{t(h.detalle)}</Texto></View>
    </Pressable>)}
  </Pantalla>;
}

const s = StyleSheet.create({
  pantalla: { gap: 18, paddingBottom: 28 },
  // Crecen hasta llenar el alto; con letra ampliada mandan los textos y la pantalla se desliza.
  tarjeta: { flexGrow: 1, flexShrink: 0, minHeight: 150, borderRadius: 32, padding: 22, justifyContent: 'space-between', gap: 14, ...sombra },
  icono: { marginLeft: -6 }, // Alinea el trazo, no su caja, con el texto.
  titulo: { fontSize: 26, lineHeight: 32, marginBottom: 2 },
});
