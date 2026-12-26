import { Tabs } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GuardiaDatos from '../../components/GuardiaDatos';
import Icono from '../../components/Icono';
import { useLetra } from '../../components/Letra';
import { color } from '../../theme';

const icono = (nombre) => function IconoPestana({ focused }) {
  return <View style={[s.pildora, focused && s.activa]}><Icono nombre={nombre} /></View>;
};
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const etiqueta = useLetra({ fontSize: width < 360 ? 11 : 12, lineHeight: 16, fontWeight: '600', marginTop: 4 });
  return <GuardiaDatos><Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.texto, tabBarInactiveTintColor: color.suave,
    tabBarLabelStyle: etiqueta, tabBarIconStyle: s.icono, tabBarItemStyle: s.pestana,
    tabBarStyle: { height: 80 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(8, insets.bottom), backgroundColor: color.tarjeta, borderTopColor: color.borde } }}>
    <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarAccessibilityLabel: 'Inicio', tabBarIcon: icono('casa') }} />
    <Tabs.Screen name="herramientas" options={{ title: 'Herramientas', tabBarAccessibilityLabel: 'Herramientas', tabBarIcon: icono('corazon') }} />
    <Tabs.Screen name="aprende" options={{ title: 'Aprende', tabBarAccessibilityLabel: 'Aprende', tabBarIcon: icono('libro') }} />
    <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarAccessibilityLabel: 'Perfil', tabBarIcon: icono('persona') }} />
  </Tabs></GuardiaDatos>;
}

const s = StyleSheet.create({
  // El ancho parte del nombre: "Herramientas" cabe completa a 320 px.
  pestana: { paddingHorizontal: 0, flexBasis: 'auto' },
  icono: { width: 56, height: 32 },
  pildora: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  activa: { backgroundColor: color.accion },
});
