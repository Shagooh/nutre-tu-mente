import { createContext } from 'react';

// Se guardan en el repositorio para funcionar sin conexión. Licencia OFL junto a los archivos.
export const FUENTES = {
  DMSans_400Regular: require('../assets/fuentes/DMSans_400Regular.ttf'),
  DMSans_600SemiBold: require('../assets/fuentes/DMSans_600SemiBold.ttf'),
  DMSans_700Bold: require('../assets/fuentes/DMSans_700Bold.ttf'),
  DMSerifDisplay_400Regular: require('../assets/fuentes/DMSerifDisplay_400Regular.ttf'),
};

export const TITULO = 'DMSerifDisplay_400Regular';

// Mientras no estén listas, o si fallan, vale false y se usa la letra del sistema.
export const LetraLista = createContext(false);

export function familia(peso = '400') {
  const n = peso === 'bold' ? 700 : Number(peso) || 400;
  return n >= 700 ? 'DMSans_700Bold' : n >= 600 ? 'DMSans_600SemiBold' : 'DMSans_400Regular';
}
