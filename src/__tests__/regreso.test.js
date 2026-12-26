import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { hoyISO } from '../logic';
import { datosVacios, useStore } from '../store';

jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() } }));
const KEY = 'nutre-tu-mente:v1';
const hace = (dias) => { const d = new Date(); d.setDate(d.getDate() - dias); return hoyISO(d); };
let blob, cambiarEstado;
const guardado = () => JSON.parse(blob);
beforeEach(() => {
  AsyncStorage.getItem.mockImplementation(async (k) => (k === KEY ? blob : null));
  AsyncStorage.setItem.mockImplementation(async (_, v) => { blob = v; });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => { cambiarEstado = fn; return { remove: jest.fn() }; });
});
afterEach(() => jest.restoreAllMocks());
const sembrar = (cambios) => { blob = JSON.stringify({ ...datosVacios(), perfil: { nombre: 'Cata', recordatorios: [] }, ...cambios }); };
const abrir = async () => {
  const hook = renderHook(() => useStore());
  await waitFor(() => expect(guardado().ultimaVisita).toBe(hoyISO()));
  await act(async () => {});
  return hook.result;
};

test.each([[4, true, 1], [3, true, 1], [2, false, 0], [1, false, 0]])('al arrancar tras %i días: mensaje %s', async (dias, vuelve, retornos) => {
  sembrar({ ultimaVisita: hace(dias) });
  const store = await abrir();
  expect(store.current.vuelve).toBe(vuelve);
  expect(guardado().retornos).toBe(retornos);
});

test('sin perfil no hay mensaje', async () => {
  sembrar({ perfil: null, ultimaVisita: hace(9) });
  expect((await abrir()).current.vuelve).toBe(false);
});

test('al volver de segundo plano aparece una vez y no reaparece el mismo día', async () => {
  sembrar({ ultimaVisita: hoyISO() });
  const store = await abrir();
  expect(store.current.vuelve).toBe(false);
  await act(async () => { await store.current.actualizar(() => ({ ultimaVisita: hace(4) })); });
  await act(async () => cambiarEstado('background'));
  expect(store.current.vuelve).toBe(false);
  await act(async () => { cambiarEstado('active'); cambiarEstado('active'); });
  await waitFor(() => expect(store.current.vuelve).toBe(true));
  await act(async () => {});
  expect(store.current.vuelve).toBe(true);
  expect(guardado()).toMatchObject({ retornos: 1, ultimaVisita: hoyISO() });
  // Un cambio breve de app no lo cierra; cerrarlo sí, y no vuelve a salir.
  await act(async () => cambiarEstado('active'));
  expect(store.current.vuelve).toBe(true);
  act(() => store.current.cerrarVuelve());
  await act(async () => cambiarEstado('active'));
  expect(store.current.vuelve).toBe(false);
  expect(guardado().retornos).toBe(1);
});
