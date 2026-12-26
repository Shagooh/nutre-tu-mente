import { proyectarRoble } from '../roble-mensual';
import React from 'react';
import { act, create } from 'react-test-renderer';
import Planta from '../components/Planta';

// El roble muestra el mes en curso: "hoy" queda fijo para que las pruebas no caduquen al cambiar de mes.
beforeEach(() => { jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-13T12:00Z')); });
afterEach(() => { jest.restoreAllMocks(); });

const dia = (fecha) => ({ _confirmadoMs: Date.parse(fecha + 'T12:00Z') });
test('el mes actual no depende del último confirmado y los provisionales suman una sola fecha', () => {
  const lista = [dia('2026-10-31'), dia('2026-11-01'), dia('2026-11-01'), { fecha: '2099-12-10' }];
  expect(proyectarRoble('A', lista, '2026-11-13')).toMatchObject({ mes: '2026-11', dias: 1 });
  expect(proyectarRoble('local', lista, '2099-12-10')).toMatchObject({ mes: '2099-12', dias: 1 });
  expect(proyectarRoble('A', lista, '2026-12-01')).toMatchObject({ mes: '2026-12', dias: 0 });
  expect(proyectarRoble(null, lista, null)).toBeNull();
  expect(proyectarRoble('A', lista, '2026-11-13').tree.seed).not.toBe(proyectarRoble('B', lista, '2026-11-13').tree.seed);
});
test('31 fechas siguen contando aunque el último dibujo corresponda al índice 29', () => {
  const lista = Array.from({ length: 31 }, (_, i) => dia('2026-12-' + String(i + 1).padStart(2, '0')));
  expect(proyectarRoble('A', lista, '2026-12-31')).toMatchObject({ dias: 31, tree: { growthDay: 29 } });
});

test('el primer día confirmado sustituye la bellota por el SVG del brote', async () => {
  let vista;
  await act(async () => { vista = create(<Planta flor="roble" uid="A" checkins={[]} grande />); });
  expect(JSON.stringify(vista.toJSON())).toContain('Roble · Bellota');
  await act(async () => vista.update(<Planta flor="roble" uid="A" checkins={[dia('2026-11-01')]} grande />));
  const resultado = JSON.stringify(vista.toJSON());
  expect(resultado).toContain('Roble · Noviembre 2026 · 1 día registrado');
  expect(resultado).toContain('day-01');
  await act(async () => vista.unmount());
});
