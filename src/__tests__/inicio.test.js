import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import Hoy from '../screens/Hoy';
import { relojBosque } from '../reloj-bosque';

jest.setTimeout(20000);
const checkin = (dia) => ({ schemaVersion: 2, id: 'c-' + dia, fecha: dia, diaBosque: dia, hora: '09:00', instante: dia + 'T12:00:00.000Z', emocion: 'triste', intensidad: 1, necesidad: 'comer', cuidado: '' });
const datos = (cambios = {}) => ({ bosqueId: 'bosque', perfil: { flor: 'roble', nombre: 'Cata', estilo: 'autocuidado', trato: 'femenino' }, checkins: [], cuestas: [], lecciones: [], mental: [], ...cambios });
beforeEach(() => jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-12-24'));
afterEach(() => jest.restoreAllMocks());

test('al deslizar, un solo botón de apoyo queda accesible y abre el mismo flujo', () => {
  const abrir = jest.fn();
  render(<Hoy datos={datos()} onAbrir={abrir} />);
  const botones = () => screen.getAllByRole('button', { name: 'Me está costando' });
  const deslizar = (y) => fireEvent.scroll(screen.UNSAFE_getByType(ScrollView), { nativeEvent: { contentOffset: { y } } });
  fireEvent(screen.getByRole('button', { name: 'Me está costando' }).parent.parent, 'layout', { nativeEvent: { layout: { y: 200, height: 160 } } });
  deslizar(100);
  expect(botones()).toHaveLength(1);
  deslizar(400);
  expect(screen.getAllByText('Me está costando', { includeHiddenElements: true })).toHaveLength(2);
  expect(botones()).toHaveLength(1);
  fireEvent.press(botones()[0]);
  expect(abrir).toHaveBeenCalledWith('cuesta');
  deslizar(0);
  expect(screen.getAllByText('Me está costando', { includeHiddenElements: true })).toHaveLength(1);
});

test('Mi bosque resume el mes sin leyenda y abre el bosque', () => {
  const abrir = jest.fn();
  render(<Hoy datos={datos({ checkins: [checkin('2026-12-01'), checkin('2026-12-24')] })} onAbrir={abrir} />);
  expect(screen.getByText('Diciembre · 2 días registrados')).toBeTruthy();
  expect(screen.queryByText(/Colores e iconos/)).toBeNull();
  expect(screen.getByText('Hacer otro')).toBeTruthy();
  fireEvent.press(screen.getByText('Mi bosque'));
  expect(abrir).toHaveBeenCalledWith('bosque');
});

test('conserva los avisos condicionales y la flor de un perfil antiguo', () => {
  const cerrar = jest.fn();
  const cuestas = Array.from({ length: 5 }, () => ({ fecha: new Date().toLocaleDateString('sv-SE') }));
  render(<Hoy datos={datos({ cuestas, perfil: { flor: 'girasol', nombre: 'Cata', estilo: 'autocuidado' } })} vuelve nubeActiva onCerrarVuelve={cerrar} onAbrir={jest.fn()} />);
  fireEvent.press(screen.getByText('Ahora no'));
  expect(cerrar).toHaveBeenCalled();
  expect(screen.getByText(/Esta semana ha sido intensa/)).toBeTruthy();
  expect(screen.getByText('Crear cuenta (opcional)')).toBeTruthy();
  expect(screen.getByLabelText(/Tu Girasol/)).toBeTruthy();
  expect(screen.queryByText('Mi bosque')).toBeNull();
});

test('al volver recibe el texto acordado, sin contar días, y puede ir al check-in', () => {
  const cerrar = jest.fn(), abrir = jest.fn();
  const { rerender } = render(<Hoy datos={datos()} vuelve onCerrarVuelve={cerrar} onAbrir={abrir} />);
  expect(screen.getByText('Me alegra que hayas vuelto, Cata. ¿Cómo te va hoy?')).toBeTruthy();
  expect(screen.queryByText(/te estuvo esperando/)).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Hacer check-in' }));
  expect(cerrar).toHaveBeenCalledTimes(1);
  expect(abrir).toHaveBeenCalledWith('checkin');
  rerender(<Hoy datos={datos({ perfil: { ...datos().perfil, nombre: 'tú' } })} vuelve onCerrarVuelve={cerrar} onAbrir={abrir} />);
  expect(screen.getByText('Me alegra que hayas vuelto. ¿Cómo te va hoy?')).toBeTruthy();
  rerender(<Hoy datos={datos()} vuelve={false} onCerrarVuelve={cerrar} onAbrir={abrir} />);
  expect(screen.queryByText(/hayas vuelto/)).toBeNull();
});
