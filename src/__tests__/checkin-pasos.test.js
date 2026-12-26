import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { BackHandler, Platform } from 'react-native';
import CheckIn from '../screens/CheckIn';
import { ICONOS_EMOCION, TINTA_EMOCION } from '../components/IconoEmocion';
import { EMOCIONES_CHECKIN } from '../content/checkin';
import { emotionalPalettes } from '../../roble/emotions';

jest.mock('react-native/Libraries/Components/Keyboard/KeyboardAvoidingView', () => ({ __esModule: true, default: require('react-native').View }));
jest.setTimeout(20000);
const tocar = (nombre) => fireEvent.press(screen.getByText(nombre));
const elegir = (nombre) => fireEvent.press(screen.getByRole('radio', { name: nombre }));
const NOTA = 'Cómo me puedo cuidar ahora, opcional';
function hastaCuidado(necesidad = 'No sé') {
  elegir('Con ansiedad'); elegir('mucho'); tocar('Siguiente');
  elegir(necesidad); tocar('Siguiente');
}

test('ansiosa, mucho y No sé ofrece respirar y Me está costando antes de guardar', () => {
  const abrir = jest.fn();
  render(<CheckIn onGuardar={jest.fn()} onCerrar={jest.fn()} onAbrirCuidado={abrir} />);
  hastaCuidado();
  expect(screen.getByText(/La ansiedad se siente fuerte/)).toBeTruthy();
  expect(screen.getByText('Partamos por respirar un minuto y después vemos.')).toBeTruthy();
  expect(screen.queryByText('Gracias por mirarte hoy.')).toBeNull();
  tocar('Respira 1 minuto'); tocar('Me está costando');
  expect(abrir.mock.calls).toEqual([['/respira'], ['/me-esta-costando']]);
});

test('un recurso pendiente deja la validación sin promesa de audio', () => {
  render(<CheckIn onGuardar={jest.fn()} onCerrar={jest.fn()} onAbrirCuidado={jest.fn()} />);
  hastaCuidado('Descansar');
  expect(screen.getByText(/La ansiedad se siente fuerte/)).toBeTruthy();
  expect(screen.queryByText(/audio/)).toBeNull();
});

test('volver conserva lo elegido y lo escrito; cerrar no guarda', () => {
  const guardar = jest.fn(); const cerrar = jest.fn();
  render(<CheckIn onGuardar={guardar} onCerrar={cerrar} />);
  hastaCuidado('Comer');
  fireEvent.changeText(screen.getByLabelText(NOTA), 'Un té');
  tocar('‹ Atrás');
  expect(screen.getByRole('radio', { name: 'Comer' })).toBeChecked();
  tocar('Siguiente');
  expect(screen.getByLabelText(NOTA).props.value).toBe('Un té');
  tocar('‹ Atrás'); tocar('‹ Atrás');
  expect(screen.getByRole('radio', { name: 'Con ansiedad' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'mucho' })).toBeChecked();
  tocar('‹ Cerrar');
  expect(cerrar).toHaveBeenCalledTimes(1);
  expect(guardar).not.toHaveBeenCalled();
});

test('se guarda sin escribir un cuidado', async () => {
  const guardar = jest.fn(async () => {});
  render(<CheckIn onGuardar={guardar} onCerrar={jest.fn()} />);
  hastaCuidado('Comer'); tocar('Guardar');
  await waitFor(() => expect(screen.getByText('Gracias por mirarte hoy.')).toBeTruthy());
  expect(Object.keys(guardar.mock.calls[0][0]).sort()).toEqual(
    ['_captura', 'cuidado', 'diaBosque', 'emocion', 'fecha', 'hora', 'id', 'instante', 'intensidad', 'necesidad', 'schemaVersion']);
  expect(guardar.mock.calls[0][0].cuidado).toBe('');
});

test('Atrás de Android retrocede un paso, espera el guardado y cede si hay otra pantalla encima', async () => {
  const original = Platform.OS;
  const quitar = jest.fn();
  let pulsar;
  const oir = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, fn) => { pulsar = fn; return { remove: quitar }; });
  const atras = () => { let usado; act(() => { usado = pulsar(); }); return usado; };
  Platform.OS = 'android';
  try {
    let terminar;
    const props = { onGuardar: () => new Promise((ok) => { terminar = ok; }), onCerrar: jest.fn() };
    const { rerender } = render(<CheckIn {...props} />);
    expect(atras()).toBe(false);
    hastaCuidado('Comer');
    expect(atras()).toBe(true);
    expect(screen.getByRole('radio', { name: 'Comer' })).toBeChecked();
    tocar('Siguiente'); tocar('Guardar');
    expect(atras()).toBe(true);
    expect(screen.getByText('Guardando…')).toBeTruthy();
    await act(async () => terminar());
    expect(atras()).toBe(false);
    rerender(<CheckIn {...props} enfocada={false} />);
    expect(quitar).toHaveBeenCalled();
    expect(oir).toHaveBeenCalledTimes(1);
  } finally { Platform.OS = original; oir.mockRestore(); }
});

test('cada emoción tiene un icono distinto que se distingue de su color', () => {
  const luz = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((total, c, i) => total + c * [0.2126, 0.7152, 0.0722][i], 0);
  expect(new Set(EMOCIONES_CHECKIN.map((e) => ICONOS_EMOCION[e.id])).size).toBe(10);
  for (const e of EMOCIONES_CHECKIN) {
    expect((luz(emotionalPalettes[e.id].base) + 0.05) / (luz(TINTA_EMOCION) + 0.05)).toBeGreaterThanOrEqual(3);
  }
});
