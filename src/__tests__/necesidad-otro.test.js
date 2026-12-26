import { fireEvent, render, screen } from '@testing-library/react-native';
import RobleMensual from '../components/RobleMensual';
import { validarCalendario } from '../contrato-bosque';
import { cuidadoDisponible } from '../cuidado-disponible';
import { aplicarSync, limpiar } from '../fusion';
import { relojBosque } from '../reloj-bosque';
import { filtrarEvento } from '../reportes';
import CheckIn from '../screens/CheckIn';
import { datosVacios, prepararDatos } from '../store';

jest.mock('react-native/Libraries/Components/Keyboard/KeyboardAvoidingView', () => ({ __esModule: true, default: require('react-native').View }));
jest.setTimeout(20000);
afterEach(() => jest.restoreAllMocks());
const otro = (cambios = {}) => ({
  schemaVersion: 2, id: 'otro-1', fecha: '2026-12-24', diaBosque: '2026-12-24', hora: '09:00', instante: '2026-12-24T12:00:00.000Z',
  emocion: 'ansiosa', intensidad: 3, necesidad: 'otro', necesidadTexto: 'Silencio', cuidado: '', ...cambios,
});

test('acepta "Otro" con texto o sin él y rechaza textos fuera del contrato', () => {
  expect(validarCalendario(otro())).toBe(true);
  expect(validarCalendario(otro({ necesidadTexto: 'x'.repeat(280) }))).toBe(true);
  const { necesidadTexto, ...sinTexto } = otro();
  expect(validarCalendario(sinTexto)).toBe(true);
  for (const cambios of [{ necesidadTexto: '' }, { necesidadTexto: ' Silencio' }, { necesidadTexto: 'x'.repeat(281) },
    { necesidadTexto: 3 }, { necesidadTexto: undefined }, { necesidad: 'descansar' }]) {
    expect(validarCalendario(otro(cambios))).toBe(false);
  }
});

test('se abre desde el teléfono y desde la nube sin perder el texto', () => {
  expect(prepararDatos({ checkins: [otro()] }).checkins).toEqual([otro()]);
  const d = aplicarSync({ ...datosVacios(), checkins: [] }, { remoto: { checkins: [limpiar(otro())], cuestas: [], mental: [] }, subidos: {} });
  expect(d.checkins[0]).toMatchObject({ necesidad: 'otro', necesidadTexto: 'Silencio', _s: true });
});

test('responde solo con la validación y el apoyo por intensidad', () => {
  expect(cuidadoDisponible('ansiosa', 'otro', 3)).toMatchObject({ accion: null, recursos: [], apoyo: { href: '/me-esta-costando' } });
  expect(cuidadoDisponible('ansiosa', 'otro', 1).validacion).toContain('La ansiedad se siente fuerte');
  expect(cuidadoDisponible('ansiosa', 'otro', 1).apoyo).toBeNull();
});

test('Mi bosque muestra "Otro" y lo que escribió', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-12-24');
  render(<RobleMensual bosqueId="b" checkins={[otro()]} onAbrirCuidado={jest.fn()} />);
  fireEvent.press(screen.getByRole('button', { name: /^24 de diciembre · / }));
  expect(screen.getByText('Necesidad: Otro')).toBeTruthy();
  expect(screen.getByText('Lo que necesitabas: Silencio')).toBeTruthy();
});

test('el check-in todavía no ofrece "Otro"', () => {
  render(<CheckIn onGuardar={jest.fn()} onCerrar={jest.fn()} />);
  fireEvent.press(screen.getByRole('radio', { name: 'Con ansiedad' }));
  fireEvent.press(screen.getByRole('radio', { name: 'mucho' }));
  fireEvent.press(screen.getByText('Siguiente'));
  expect(screen.getAllByRole('radio')).toHaveLength(7);
  expect(screen.queryByRole('radio', { name: 'Otro' })).toBeNull();
});

test('un reporte de error no contiene el texto', () => {
  const evento = { message: 'Silencio', extra: otro(), contexts: { registro: otro() }, exception: { values: [{ value: 'Silencio' }] }, tags: { codigo: 'storage', nota: 'Silencio' } };
  expect(JSON.stringify(filtrarEvento(evento))).not.toContain('Silencio');
});
