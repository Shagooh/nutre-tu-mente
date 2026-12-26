import { useContext } from 'react';
import { Platform, StyleSheet, Text as TextoBase, TextInput as EntradaBase } from 'react-native';
import { familia, LetraLista, TITULO } from '../letra';

// Android no combina una fuente propia con fontWeight: cada peso es un archivo distinto.
export function useLetra(style) {
  const lista = useContext(LetraLista);
  const { fontFamily, ...plano } = StyleSheet.flatten(style) || {};
  if (!lista) return plano;
  const nombre = fontFamily || familia(plano.fontWeight);
  const respaldo = nombre === TITULO ? 'Georgia, serif' : 'system-ui, sans-serif';
  return { ...plano, fontFamily: Platform.OS === 'web' ? `${nombre}, ${respaldo}` : nombre, fontWeight: 'normal' };
}

// Sustituyen a los de react-native en toda la app.
export function Text({ style, ...props }) {
  return <TextoBase {...props} style={useLetra(style)} />;
}

export function TextInput({ style, ...props }) {
  return <EntradaBase {...props} style={useLetra(style)} />;
}
