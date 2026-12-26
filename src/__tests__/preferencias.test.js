import { fusionarPerfil } from '../contratos-sync';
import { FRASES } from '../content';
import { fraseDelDia } from '../logic';
import { alternarEstilo, alternarMomento, estilosDe, momentosDe, normalizarPreferencias } from '../preferencias';
import { prepararDatos } from '../store';

const perfil = { nombre: 'Ana', recordatorios: [], momento: 'tarde', estilo: 'motivacional' };

test('un perfil anterior conserva su elección, su frase y no cambia al abrir la app', () => {
  expect(momentosDe(perfil)).toEqual(['tarde']);
  expect(estilosDe(perfil)).toEqual(['motivacional']);
  expect(fraseDelDia(estilosDe(perfil), 40)).toBe(FRASES.motivacional[40 % FRASES.motivacional.length]);
  expect(prepararDatos({ perfil, cuentaUid: 'A' })).toMatchObject({ perfil, perfilSucio: false });
  expect(prepararDatos({ perfil }).perfil).toEqual(perfil);
});

test('las listas tienen prioridad, se ordenan y lo desconocido se ignora sin perder lo anterior', () => {
  const nuevo = { ...perfil, momentos: ['noche', 'manana'], estilos: ['afirmaciones', 'autocuidado'], avisoRegreso: true };
  expect(momentosDe(nuevo)).toEqual(['manana', 'noche']);
  expect(estilosDe(nuevo)).toEqual(['autocuidado', 'afirmaciones']);
  expect(prepararDatos({ perfil: nuevo }).perfil).toEqual({ ...nuevo, momentos: ['manana', 'noche'], estilos: ['autocuidado', 'afirmaciones'] });
  for (const estilos of [[], ['autocuidado', 'autocuidado'], ['calma'], ['motivacional', 'autocuidado', 'afirmaciones'], 'autocuidado', null]) {
    expect(normalizarPreferencias({ ...perfil, estilos })).toEqual(perfil);
  }
  expect(normalizarPreferencias({ ...perfil, momentos: ['madrugada'], avisoRegreso: 'si' })).toEqual(perfil);
  expect(estilosDe({})).toEqual(['autocuidado']);
  expect(momentosDe({ momento: null })).toEqual([]);
});

test('elegir y quitar respeta el mínimo, el máximo y el orden del catálogo', () => {
  expect(alternarEstilo(['afirmaciones'], 'motivacional')).toEqual({ estilos: ['motivacional', 'afirmaciones'], aviso: '' });
  const dos = ['motivacional', 'autocuidado'];
  const tercero = alternarEstilo(dos, 'afirmaciones');
  expect(tercero.estilos).toBe(dos);
  expect(tercero.aviso).toContain('hasta dos');
  expect(alternarEstilo(dos, 'motivacional').estilos).toEqual(['autocuidado']);
  expect(alternarEstilo(['autocuidado'], 'autocuidado').estilos).toEqual(['autocuidado']);
  expect(alternarMomento(['noche'], 'tarde')).toEqual(['tarde', 'noche']);
  expect(alternarMomento(['noche'], 'noche')).toEqual([]);
});

test('dos estilos se alternan y ninguna frase se repite antes de agotar el suyo', () => {
  const estilos = ['autocuidado', 'afirmaciones'];
  const total = FRASES.autocuidado.length + FRASES.afirmaciones.length;
  const frases = Array.from({ length: Math.min(FRASES.autocuidado.length, FRASES.afirmaciones.length) * 2 }, (_, dia) => fraseDelDia(estilos, dia));
  frases.forEach((f, dia) => expect(FRASES[estilos[dia % 2]]).toContain(f));
  expect(new Set(frases).size).toBe(frases.length);
  expect(frases.length).toBeLessThanOrEqual(total);
});

test('la fusión une formato antiguo y nuevo, acepta otro orden y conserva el conflicto real', () => {
  const uno = { ...perfil, estilos: ['motivacional', 'autocuidado'] };
  expect(fusionarPerfil(perfil, { ...perfil, nombre: 'Eva' }, uno)).toEqual({ ...uno, nombre: 'Eva' });
  expect(fusionarPerfil(perfil, uno, { ...perfil, estilos: ['autocuidado', 'motivacional'] }).estilos).toEqual(uno.estilos);
  expect(fusionarPerfil(null, uno, { ...uno, estilos: ['autocuidado', 'motivacional'] })).toEqual(uno);
  expect(() => fusionarPerfil(perfil, uno, { ...perfil, estilos: ['afirmaciones'] })).toThrow('sync/profile-conflict');
});
