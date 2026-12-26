import { Platform } from 'react-native';

// Gama de marca. Cada color tiene una función: ver openspec/changes/redisenar-interfaz-amia/design.md.
export const color = {
  fondo: '#F7F5F2', // Linen
  tarjeta: '#FFFFFF',
  texto: '#38373C', // Carbón: todo el texto, también sobre los colores de marca.
  suave: '#55535C',
  seleccion: '#D2DDE7', // Sky: lo elegido, avisos y pausa.
  accion: '#D5A0A8', // Berry: botones de acción y pestaña activa.
  apoyo: '#EE9F80', // Sunrise: solo "Me está costando".
  dibujo: '#E37E7F', // Watermelon: solo trazos, nunca texto ni errores.
  inactivo: '#E4E0DA',
  borde: '#E4E0DA',
  contorno: '#85828B', // Límite de campos, casillas e interruptores.
  error: '#A33A2A',
};

// Pares de texto y fondo que usa la interfaz. Una prueba exige 4,5:1 en todos.
export const PARES_TEXTO = [
  ...['fondo', 'tarjeta', 'seleccion', 'accion', 'apoyo', 'inactivo'].map((fondo) => ['texto', fondo]),
  ...['fondo', 'tarjeta', 'seleccion', 'inactivo'].map((fondo) => ['suave', fondo]),
  ...['fondo', 'tarjeta', 'seleccion'].map((fondo) => ['error', fondo]),
];

export const radio = 24;

// Controles flotantes. boxShadow cubre iOS, Android 9 o posterior y web; antes de Android 9 no existe.
export const sombra = Platform.OS === 'android' && Platform.Version < 28
  ? { elevation: 4 }
  : { boxShadow: '0px 14px 26px -8px rgba(122, 74, 66, 0.28), 0px 3px 7px rgba(122, 74, 66, 0.09)' };
