import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from './Letra';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icono from './Icono';
import { TITULO } from '../letra';
import { color, radio, sombra } from '../theme';

export function Pantalla({ children, scroll = true, style, contentStyle, edges = ['top'] }) {
  return (
    <SafeAreaView style={[s.pantalla, style]} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={[s.scroll, contentStyle]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[s.scroll, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Titulo({ children, style }) {
  return <Text style={[s.titulo, style]} accessibilityRole="header">{children}</Text>;
}

export function Subtitulo({ children, style }) {
  return <Text style={[s.subtitulo, style]} accessibilityRole="header">{children}</Text>;
}

export function Texto({ children, style, suave, ...props }) {
  return <Text {...props} style={[s.texto, suave && { color: color.suave }, style]}>{children}</Text>;
}

// Informa y queda plana. Con `flota` indica que se puede tocar.
export function Tarjeta({ children, style, tono, flota }) {
  return <View style={[s.tarjeta, tono === 'cielo' && s.cielo, flota && s.flota, style]}>{children}</View>;
}

// Acceso secundario: una línea que abre otra pantalla.
export function Fila({ titulo, detalle, imagen, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.fila, pressed && { opacity: 0.7 }]}>
      {imagen}
      <View style={s.filaTextos}>
        <Text style={s.filaTitulo}>{titulo}</Text>
        {detalle ? <Text style={s.filaDetalle}>{detalle}</Text> : null}
      </View>
      <Icono nombre="avanzar" size={20} />
    </Pressable>
  );
}

export function Boton({ titulo, onPress, variante = 'primario', disabled, focusable, style }) {
  // 'apoyo' es solo para "Me está costando".
  const fondo = disabled && variante !== 'texto' ? color.inactivo
    : { primario: color.accion, apoyo: color.apoyo, suave: color.tarjeta, texto: 'transparent' }[variante];
  const plano = disabled || variante === 'texto';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      focusable={focusable}
      style={({ pressed }) => [
        s.boton,
        { backgroundColor: fondo, opacity: pressed ? 0.85 : 1 },
        !plano && sombra,
        style,
      ]}
    >
      <Text style={[s.botonTexto, plano && s.botonPlano]}>{titulo}</Text>
    </Pressable>
  );
}

// Con `multiple` se anuncia como casilla: se pueden elegir varias.
const rolEleccion = (multiple, activo) => (multiple
  ? { accessibilityRole: 'checkbox', accessibilityState: { checked: !!activo } }
  : { accessibilityRole: 'button', accessibilityState: { selected: !!activo } });

export function Chip({ texto, activo, onPress, multiple }) {
  return (
    <Pressable
      {...rolEleccion(multiple, activo)}
      onPress={onPress}
      style={[s.chip, activo && s.chipActivo]}
    >
      <Text style={[s.chipTexto, activo && s.negrita]}>{texto}</Text>
    </Pressable>
  );
}

export function Opcion({ titulo, detalle, activo, onPress, multiple }) {
  return (
    <Pressable
      {...rolEleccion(multiple, activo)}
      onPress={onPress}
      style={[s.opcion, activo && s.opcionActiva]}
    >
      <Text style={[s.opcionTitulo, activo && s.negrita]}>{titulo}</Text>
      {detalle ? <Text style={s.opcionDetalle}>{detalle}</Text> : null}
    </Pressable>
  );
}

// Escala simple de 1 a 5 con etiquetas en los extremos.
export function Escala({ valor, onCambio, izquierda, derecha }) {
  return (
    <View>
      <View style={s.escala}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={`${n} de 5`}
            accessibilityState={{ selected: valor === n }}
            onPress={() => onCambio(n)}
            style={[s.escalaBtn, valor === n && s.escalaBtnActivo]}
          >
            <Text style={[s.escalaNum, valor === n && s.negrita]}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.escalaEtiquetas}>
        <Text style={s.escalaEtiqueta}>{izquierda}</Text>
        <Text style={s.escalaEtiqueta}>{derecha}</Text>
      </View>
    </View>
  );
}

export function Barra({ paso, total }) {
  return (
    <View style={s.barra}>
      <View style={[s.barraRelleno, { width: `${(paso / total) * 100}%` }]} />
    </View>
  );
}

// El borde mide siempre lo mismo para que elegir no mueva el contenido.
const opcion = { backgroundColor: color.tarjeta, borderWidth: 2, borderColor: color.tarjeta, ...sombra };
const elegida = { backgroundColor: color.seleccion, borderColor: color.texto };

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: color.fondo },
  scroll: { padding: 24, paddingBottom: 40, flexGrow: 1 },
  titulo: { fontSize: 32, lineHeight: 38, fontFamily: TITULO, fontWeight: '700', color: color.texto, marginBottom: 8 },
  subtitulo: { fontSize: 22, lineHeight: 28, fontFamily: TITULO, fontWeight: '700', color: color.texto, marginBottom: 8 },
  texto: { fontSize: 16, lineHeight: 24, color: color.texto },
  negrita: { fontWeight: '700' },
  tarjeta: { backgroundColor: color.tarjeta, borderRadius: radio, padding: 20, marginBottom: 16 },
  cielo: { backgroundColor: color.seleccion },
  flota: sombra,
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 18, borderTopWidth: 1, borderColor: color.borde },
  filaTextos: { flex: 1 },
  filaTitulo: { fontSize: 17, lineHeight: 24, fontWeight: '600', color: color.texto },
  filaDetalle: { fontSize: 15, lineHeight: 21, color: color.suave },
  boton: {
    borderRadius: 999,
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonTexto: { fontSize: 17, fontWeight: '700', textAlign: 'center', color: color.texto },
  botonPlano: { color: color.suave, fontWeight: '600' },
  chip: { ...opcion, borderRadius: 999, minHeight: 46, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 16, marginRight: 10, marginBottom: 12 },
  chipActivo: elegida,
  chipTexto: { fontSize: 16, color: color.texto },
  opcion: { ...opcion, borderRadius: radio, paddingVertical: 16, paddingHorizontal: 20, marginBottom: 12 },
  opcionActiva: elegida,
  opcionTitulo: { fontSize: 17, fontWeight: '600', color: color.texto },
  opcionDetalle: { fontSize: 15, color: color.suave, marginTop: 2 },
  escala: { flexDirection: 'row', justifyContent: 'space-between' },
  escalaBtn: { ...opcion, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  escalaBtnActivo: elegida,
  escalaNum: { fontSize: 18, fontWeight: '600', color: color.texto },
  escalaEtiquetas: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  escalaEtiqueta: { fontSize: 14, color: color.suave },
  barra: { height: 6, backgroundColor: color.inactivo, borderRadius: 3, overflow: 'hidden' },
  barraRelleno: { height: 6, backgroundColor: color.accion, borderRadius: 3 },
});
