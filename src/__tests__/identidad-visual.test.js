import { render, screen, fireEvent } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { Boton, Titulo } from '../components/ui';
import { Text } from '../components/Letra';
import { LetraLista, TITULO } from '../letra';
import { color, PARES_TEXTO } from '../theme';
import Ajustes from '../screens/Ajustes';

const luz = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((total, c, i) => total + c * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const estilo = (texto) => StyleSheet.flatten(screen.getByText(texto).props.style);

test.each(PARES_TEXTO)('el texto %s sobre %s alcanza 4,5:1', (texto, fondo) => {
  expect(contraste(color[texto], color[fondo])).toBeGreaterThanOrEqual(4.5);
});
test.each(['fondo', 'tarjeta'])('el contorno de los campos se distingue sobre %s', (fondo) => {
  expect(contraste(color.contorno, color[fondo])).toBeGreaterThanOrEqual(3);
});

test('con las fuentes listas cada peso usa su archivo; si fallan queda la letra del sistema', () => {
  const muestra = <><Titulo>Pregunta</Titulo><Text>Normal</Text><Text style={{ fontWeight: '700' }}>Fuerte</Text></>;
  const { rerender } = render(<LetraLista.Provider value={true}>{muestra}</LetraLista.Provider>);
  expect(estilo('Pregunta').fontFamily).toBe(TITULO);
  expect(estilo('Normal').fontFamily).toBe('DMSans_400Regular');
  expect(estilo('Fuerte')).toMatchObject({ fontFamily: 'DMSans_700Bold', fontWeight: 'normal' });
  rerender(<LetraLista.Provider value={false}>{muestra}</LetraLista.Provider>);
  for (const texto of ['Pregunta', 'Normal', 'Fuerte']) expect(estilo(texto).fontFamily).toBeUndefined();
  expect(estilo('Fuerte').fontWeight).toBe('700');
});

test('un botón desactivado cambia de color, pierde la sombra y comunica su estado', () => {
  const { rerender } = render(<Boton titulo="Guardar" onPress={() => {}} />);
  const leer = () => StyleSheet.flatten(screen.getByRole('button').props.style);
  expect(leer()).toMatchObject({ backgroundColor: color.accion, boxShadow: expect.any(String) });
  rerender(<Boton titulo="Guardar" onPress={() => {}} disabled />);
  expect(leer().backgroundColor).toBe(color.inactivo);
  expect(leer().boxShadow).toBeUndefined();
  expect(screen.getByRole('button')).toBeDisabled();
});

describe('confirmación de borrado', () => {
  const abrir = (usuario) => {
    const onBorrar = jest.fn(async () => {});
    render(<Ajustes perfil={{ nombre: 'Prueba', flor: 'roble', estilo: 'calma', recordatorios: [] }} nubeActiva usuario={usuario} onBorrar={onBorrar} />);
    fireEvent.press(screen.getByText('Borrar todos mis datos'));
    return onBorrar;
  };
  const aviso = 'Al borrar tus datos se borrará también tu progreso dentro de la app, eso incluye tus check-in y anotaciones.';

  test('No borrar cierra el aviso sin tocar los datos', () => {
    const onBorrar = abrir(null);
    expect(screen.getByText(aviso)).toBeTruthy();
    expect(screen.queryByText(/copia en la nube/)).toBeNull();
    fireEvent.press(screen.getByText('No borrar'));
    expect(onBorrar).not.toHaveBeenCalled();
    expect(screen.queryByText(aviso)).toBeNull();
  });
  test('con cuenta avisa de la nube y del cierre de sesión, y Sí, borrar ejecuta el borrado', () => {
    const onBorrar = abrir({ email: 'persona@example.com' });
    expect(screen.getByText(/copia en la nube y se cerrará tu sesión/)).toBeTruthy();
    fireEvent.press(screen.getByText('Sí, borrar'));
    expect(onBorrar).toHaveBeenCalledTimes(1);
  });
});
