import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { encuadre } from '../components/ArbolRoble';
import RobleMensual from '../components/RobleMensual';
import Progreso from '../screens/Progreso';
import { EMOCIONES_CHECKIN } from '../content/checkin';
import { diaEnPalabras, mesEnPalabras } from '../fechas';
import { relojBosque } from '../reloj-bosque';

jest.setTimeout(20000);
const registro = (dia, cambios = {}) => ({
  schemaVersion: 2, id: 'r-' + dia, fecha: dia, diaBosque: dia, hora: '09:00', instante: dia + 'T12:00:00.000Z',
  emocion: 'triste', intensidad: 2, necesidad: 'comer', cuidado: 'Un té', ...cambios,
});
const dias = () => screen.getAllByRole('button').map((b) => b.props.accessibilityLabel).filter((e) => / de diciembre · /.test(e));
beforeEach(() => jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-12-24'));
afterEach(() => jest.restoreAllMocks());

test('las fechas en palabras no cambian de día ni de mes', () => {
  expect(diaEnPalabras('2026-12-01')).toBe('1 de diciembre');
  expect(diaEnPalabras('2027-01-31')).toBe('31 de enero');
  expect(mesEnPalabras('2027-01')).toBe('Enero 2027');
});

test('muestra seguidos los días 1, 2 y 4, sin señal del día 3', () => {
  render(<RobleMensual bosqueId="b" checkins={['2026-12-04', '2026-12-01', '2026-12-02'].map((d) => registro(d))} />);
  expect(dias().map((e) => e.split(' ')[0])).toEqual(['1', '2', '4']);
  expect(screen.queryByText('3')).toBeNull();
  expect(screen.getByText('Diciembre 2026 · 3 días registrados')).toBeTruthy();
});

test('un día abre su detalle bajo su fila, con estado, y se cierra al tocarlo otra vez', () => {
  const lista = Array.from({ length: 8 }, (_, i) => registro(`2026-12-${String(17 + i)}`, { _s: i === 7 }));
  render(<RobleMensual bosqueId="b" checkins={lista} />);
  const boton = (d) => screen.getByRole('button', { name: new RegExp(`^${d} de diciembre · `) });
  fireEvent(boton(17).parent.parent, 'layout', { nativeEvent: { layout: { width: 342 } } });
  fireEvent.press(boton(17));
  expect(screen.getByText('17 de diciembre')).toBeTruthy();
  expect(screen.getByText('Emoción: Triste · Intensidad: medio')).toBeTruthy();
  expect(screen.getByText('Cuidado que escribiste: Un té')).toBeTruthy();
  expect(screen.getByText('Fecha provisional · Solo en este teléfono')).toBeTruthy();
  const orden = JSON.stringify(screen.toJSON());
  const detalle = orden.indexOf('Cuidado que escribiste');
  expect(orden.indexOf('22 de diciembre · ')).toBeLessThan(detalle);
  expect(orden.indexOf('23 de diciembre · ')).toBeGreaterThan(detalle);
  fireEvent.press(boton(24));
  expect(screen.queryByText('17 de diciembre')).toBeNull();
  expect(screen.getByText('Fecha provisional · Sincronizado')).toBeTruthy();
  fireEvent.press(boton(24));
  expect(screen.queryByText('24 de diciembre')).toBeNull();
});

test('la leyenda está siempre visible con las diez emociones, también sin registros', () => {
  render(<RobleMensual bosqueId="b" checkins={[]} />);
  expect(screen.getByText('Este mes aún no tiene registros.')).toBeTruthy();
  expect(screen.getByText('Colores e iconos provisionales · en revisión clínica')).toBeTruthy();
  for (const e of EMOCIONES_CHECKIN) {
    const nombre = { tranquila: 'En calma', triste: 'Triste', 'no-se': 'No sé' }[e.id];
    const entrada = nombre ? screen.getByLabelText(`${nombre} · ${e.color}`) : screen.getByLabelText(new RegExp(` · ${e.color}$`));
    expect(within(entrada).getByText(/./)).toBeTruthy();
  }
});

test('Progreso muestra el árbol y abre Mi bosque, sin leyenda ni días', () => {
  const abrir = jest.fn();
  const datos = { bosqueId: 'b', perfil: { flor: 'roble', nombre: 'Cata' }, checkins: [registro('2026-12-24')], cuestas: [], lecciones: [], mental: [], retornos: 0 };
  render(<Progreso datos={datos} onEspacioMental={jest.fn()} onAbrirBosque={abrir} />);
  expect(screen.getByLabelText('Roble · Diciembre 2026 · 1 día registrado')).toBeTruthy();
  expect(screen.queryByText('Colores e iconos')).toBeNull();
  expect(screen.getByLabelText('2026-12-24 · Triste')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Mi bosque' }));
  expect(abrir).toHaveBeenCalled();
});

test('el encuadre se abre sin saltos y deja entera la copa de un mes completo', () => {
  const lados = Array.from({ length: 31 }, (_, i) => Number(encuadre(i + 1).split(' ')[2]));
  lados.slice(1).forEach((lado, i) => expect(lado).toBeGreaterThanOrEqual(lados[i]));
  const [x, y, lado] = encuadre(31).split(' ').map(Number);
  // Límites medidos del dibujo con 31 días.
  expect(x).toBeLessThan(-29); expect(y).toBeLessThan(12);
  expect(x + lado).toBeGreaterThan(970); expect(y + lado).toBeGreaterThan(890);
});
