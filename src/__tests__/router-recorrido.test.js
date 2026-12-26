import { renderRouter, screen, fireEvent, act } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { datosVacios } from '../store';
import RootLayout from '../app/_layout';
import TabsLayout from '../app/(tabs)/_layout';
import Inicio from '../app/(tabs)/index';
import Herramientas from '../app/(tabs)/herramientas';
import Aprende from '../app/(tabs)/aprende';
import Perfil from '../app/(tabs)/perfil';
import CheckIn from '../app/check-in';
import MeCuesta from '../app/me-esta-costando';
import Respira from '../app/respira';
import Cuenta from '../app/cuenta';
import Progreso from '../app/progreso';
import Leccion from '../app/leccion/[id]';
import Bienvenida from '../app/bienvenida';
import Bosque from '../app/bosque';
import { relojBosque } from '../reloj-bosque';

let mockDatos;
let mockSetDatos;
let mockNotificar;
let mockRevision = false;
jest.mock('../modo-revision', () => ({ get revisionDiagnostico() { return mockRevision; } }));
const mockActualizar = jest.fn(async () => {});
jest.mock('../store', () => ({
  ...jest.requireActual('../store'),
  useStore: () => {
    const [datos, setDatos] = require('react').useState(mockDatos);
    mockSetDatos = setDatos;
    return { datos, actualizar: mockActualizar, cerrarVuelve: jest.fn() };
  },
}));
jest.mock('../useNube', () => ({ useNube: () => ({ usuario: null, estadoSync: { estado: 'inactivo' }, borrar: jest.fn() }) }));
jest.mock('../firebase', () => ({ nubeActiva: false }));
jest.mock('../cuenta', () => ({ entrar: jest.fn(), recuperar: jest.fn(), registrar: jest.fn() }));
jest.mock('../notifications', () => ({ programarRecordatorios: jest.fn(), observarAperturas: (fn) => { mockNotificar = fn; return () => {}; } }));
jest.mock('../reportes', () => ({ iniciarReportes: jest.fn(), detenerReportes: jest.fn() }));
jest.mock('@sentry/react-native', () => ({ wrap: (C) => C }));
jest.mock('react-native/Libraries/Components/Keyboard/KeyboardAvoidingView', () => ({ __esModule: true, default: require('react-native').View }));
jest.setTimeout(20000);

const rutas = {
  _layout: RootLayout, '(tabs)/_layout': TabsLayout, '(tabs)/index': Inicio,
  '(tabs)/herramientas': Herramientas, '(tabs)/aprende': Aprende, '(tabs)/perfil': Perfil,
  'check-in': CheckIn, 'me-esta-costando': MeCuesta, respira: Respira, cuenta: Cuenta,
  progreso: Progreso, bosque: Bosque, 'leccion/[id]': Leccion, bienvenida: Bienvenida,
};
beforeEach(() => {
  mockRevision = false;
  mockDatos = { ...datosVacios(), perfil: { nombre: 'Prueba', flor: 'roble', estilo: 'autocuidado', recordatorios: [], consentimiento: '2026-11-14' } };
  jest.clearAllMocks();
});

test('la revisión integrada exige consentimiento, usa el apodo y abre las pestañas con una sesión ficticia', async () => {
  mockRevision = true;
  mockDatos.perfil = null;
  mockActualizar.mockImplementationOnce(async fn => {
    mockDatos = { ...mockDatos, ...fn(mockDatos) };
    mockSetDatos(mockDatos);
  });
  renderRouter(rutas, { initialUrl: '/bienvenida' });
  const tocar = texto => fireEvent.press(screen.getByText(texto));
  tocar('Saltar bienvenida');
  expect(screen.getByRole('button', { name: 'Acepto y continúo' })).toBeDisabled();
  fireEvent.press(screen.getByRole('checkbox'));
  tocar('Acepto y continúo');
  fireEvent.press(screen.getByRole('radio', { name: 'Neutro' }));
  tocar('Continuar');
  tocar('Probar con datos ficticios');
  for (let n = 1; n <= 11; n++) {
    if (n === 10) {
      tocar('Cuidar solo mi salud mental');
      tocar('Continuar');
    } else tocar('Saltar');
    if ([5, 8].includes(n)) tocar('Continuar');
  }
  tocar('Ninguna');
  tocar('Continuar');
  fireEvent.changeText(screen.getByLabelText('Apodo ficticio'), 'Luz');
  tocar('Continuar');
  expect(screen.getByText(/^Luz, te haces cargo/)).toBeTruthy();
  tocar('Empezar');
  for (const respuesta of ['25–34', null,
    'Afirmaciones ("Mi cuerpo no define mi valor.")', 'Textos cortos', '1 minuto', null]) {
    if (respuesta) { tocar(respuesta); tocar('Continuar'); } else tocar('Saltar');
  }
  await act(async () => tocar('Ir a Inicio'));
  expect(screen).toHavePathname('/');
  expect(screen.getByLabelText('Perfil')).toBeTruthy();
  expect(mockDatos.perfil.nombre).toBe('Luz');
  expect(mockDatos.mental).toEqual([]);
});
afterEach(() => jest.restoreAllMocks());

const emocional = (dia, emocion = 'ansiosa', extra = {}) => ({
  schemaVersion: 2, id: 'registro-' + dia, fecha: dia, diaBosque: dia, hora: '09:00',
  instante: dia + 'T12:00:00.000Z', emocion, intensidad: 3, necesidad: 'no-se', cuidado: 'Mi cuidado de ese día', ...extra,
});

test('Inicio → Mi bosque → hoja → respiración vuelve al mismo mes y detalle sin guardar otra vez', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-12-01');
  mockDatos.checkins = [emocional('2026-11-30')];
  renderRouter(rutas, { initialUrl: '/' });
  fireEvent.press(screen.getByText('Mi bosque'));
  expect(screen).toHavePathname('/bosque');
  expect(screen.getByText('Este mes aún no tiene registros.')).toBeTruthy();
  fireEvent.press(screen.getByText('Noviembre 2026'));
  const hoja = () => screen.getByRole('button', { name: /30 de noviembre · Con ansiedad/ });
  expect(hoja().props.accessibilityState.expanded).toBe(false);
  fireEvent.press(hoja());
  expect(hoja().props.accessibilityState).toMatchObject({ selected: true, expanded: true });
  expect(screen.getByText('Cuidado que escribiste: Mi cuidado de ese día')).toBeTruthy();
  expect(screen.getByText('Emoción: Con ansiedad · Intensidad: mucho')).toBeTruthy();
  expect(screen.getByText('Necesidad: No sé')).toBeTruthy();
  fireEvent.press(screen.getByText('Respira 1 minuto'));
  expect(screen).toHavePathname('/respira');
  act(() => router.back());
  expect(screen).toHavePathname('/bosque');
  expect(screen.getByText('30 de noviembre')).toBeTruthy();
  expect(hoja().props.accessibilityState.expanded).toBe(true);
  expect(mockActualizar).not.toHaveBeenCalled();
  fireEvent.press(hoja());
  expect(screen.queryByText('30 de noviembre')).toBeNull();
  fireEvent.press(screen.getByText('Volver'));
  expect(screen).toHavePathname('/');
});

test('Mi bosque conserva meses al reabrir, resume tres emociones ganadoras y separa días 30/31', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2027-01-01');
  mockDatos.checkins = [
    emocional('2026-12-01', 'contenta'), emocional('2026-12-02', 'contenta'),
    emocional('2026-12-03', 'triste'), emocional('2026-12-04', 'triste'),
    emocional('2026-12-30', 'ansiosa'), emocional('2026-12-31', 'enojada'),
    emocional('2026-12-31', 'sola', { id: 'registro-empate', instante: '2026-12-31T13:00:00.000Z' }),
  ];
  renderRouter(rutas, { initialUrl: '/bosque' });
  fireEvent.press(screen.getByText('Diciembre 2026'));
  expect(screen.getByText('Con alegría · 2 días')).toBeTruthy();
  expect(screen.getByText('Triste · 2 días')).toBeTruthy();
  expect(screen.getByText('Con ansiedad · 1 día')).toBeTruthy();
  expect(screen.queryByText('Con soledad · 1 día')).toBeNull();
  expect(screen.getByLabelText('Roble · Diciembre 2026 · 6 días registrados')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: /31 de diciembre · Con soledad/ }));
  expect(screen.getByText('Emoción: Con soledad · Intensidad: mucho')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: /30 de diciembre · Con ansiedad/ }));
  expect(screen.getByText('30 de diciembre')).toBeTruthy();
  expect(screen.queryByText('31 de diciembre')).toBeNull();
  act(() => router.replace('/'));
  fireEvent.press(screen.getByText('Mi bosque'));
  fireEvent.press(screen.getByText('Diciembre 2026'));
  expect(screen.getByLabelText('Roble · Diciembre 2026 · 6 días registrados')).toBeTruthy();
  expect(mockDatos.checkins).toHaveLength(7);
});

test('hoja histórica conserva ánimo y cuidado sin atribuirle emoción, intensidad o respuesta nueva', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-11-14');
  mockDatos.checkins = [{ schemaVersion: 1, id: 'historico', fecha: '2026-11-13', diaBosque: '2026-11-13', animo: 2, necesidades: ['descanso'], cuidado: 'Cuidado histórico' }];
  renderRouter(rutas, { initialUrl: '/bosque' });
  fireEvent.press(screen.getByRole('button', { name: /13 de noviembre · Registro histórico/ }));
  expect(screen.getByText(/Ánimo original: 2/)).toBeTruthy();
  expect(screen.getByText('Cuidado que escribiste: Cuidado histórico')).toBeTruthy();
  expect(screen.queryByText(/Intensidad:/)).toBeNull();
  expect(screen.queryByText('Respira 1 minuto')).toBeNull();
});

test('el cuidado de una hoja aplica apoyo mucho sin anunciar la secuencia o el audio ausentes', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-11-14');
  mockDatos.checkins = [emocional('2026-11-13', 'ansiosa', { necesidad: 'comer' })];
  renderRouter(rutas, { initialUrl: '/bosque' });
  fireEvent.press(screen.getByRole('button', { name: /13 de noviembre · Con ansiedad/ }));
  expect(screen.queryByText('Respira 1 minuto')).toBeNull();
  expect(screen.queryByText(/Primero respiremos/)).toBeNull();
  expect(screen.queryByText(/audio de relajación/)).toBeNull();
  fireEvent.press(screen.getByText('Me está costando'));
  expect(screen).toHavePathname('/me-esta-costando');
  act(() => router.back());
  expect(screen.getByText('13 de noviembre')).toBeTruthy();
});

test('Mi bosque exige perfil y bloquea consultas durante un borrado pendiente', () => {
  mockDatos.borrado = { tipo: 'todo', fase: 'remoto' };
  renderRouter(rutas, { initialUrl: '/bosque' });
  expect(screen.getByText('Reanudar borrado')).toBeTruthy();
  expect(screen.queryByText('Mi bosque')).toBeNull();
});

test('el enlace directo al bosque sin perfil vuelve a bienvenida', () => {
  mockDatos.perfil = null;
  renderRouter(rutas, { initialUrl: '/bosque' });
  expect(screen).toHavePathname('/bienvenida');
  expect(screen.queryByText('Mi bosque')).toBeNull();
});

test('cambiar de almacenamiento descarta el mes y la hoja de la cuenta anterior', () => {
  jest.spyOn(relojBosque, 'hoy').mockReturnValue('2026-12-01');
  mockDatos.checkins = [emocional('2026-11-30')];
  renderRouter(rutas, { initialUrl: '/bosque' });
  fireEvent.press(screen.getByText('Noviembre 2026'));
  fireEvent.press(screen.getByRole('button', { name: /30 de noviembre · Con ansiedad/ }));
  act(() => mockSetDatos({ ...mockDatos, bosqueId: 'otro-bosque', checkins: [] }));
  expect(screen.queryByText('Noviembre 2026')).toBeNull();
  expect(screen.queryByText('30 de noviembre')).toBeNull();
  expect(screen.queryByText(/Mi cuidado de ese día/)).toBeNull();
  expect(screen.getByText('Este mes aún no tiene registros.')).toBeTruthy();
});

test('un enlace al bosque de un perfil histórico conserva su especie', () => {
  mockDatos.perfil.flor = 'girasol';
  renderRouter(rutas, { initialUrl: '/bosque' });
  expect(screen.getByText(/Tu elección anterior se conserva/)).toBeTruthy();
  expect(screen.queryByText('Roble de prueba · diseño provisional')).toBeNull();
});

test('Inicio abre check-in, atrás vuelve al origen y Perfil conserva el acceso a Progreso', () => {
  renderRouter(rutas, { initialUrl: '/' });
  expect(screen).toHavePathname('/');
  for (const nombre of ['Inicio', 'Herramientas', 'Aprende', 'Perfil']) expect(screen.getByLabelText(nombre)).toBeTruthy();
  fireEvent.press(screen.getByText('¿Cómo estás hoy?'));
  expect(screen).toHavePathname('/check-in');
  fireEvent.press(screen.getByText('‹ Cerrar'));
  expect(screen).toHavePathname('/');
  act(() => router.navigate('/perfil'));
  fireEvent.press(screen.getByText('Mi progreso'));
  expect(screen).toHavePathname('/progreso');
  fireEvent.press(screen.getByText('Volver a Perfil'));
  expect(screen).toHavePathname('/perfil');
});

test('enlace directo sin perfil conserva el consentimiento y no abre la herramienta', () => {
  mockDatos.perfil = null;
  renderRouter(rutas, { initialUrl: '/check-in' });
  expect(screen).toHavePathname('/bienvenida');
  expect(screen.queryByText('¿Con qué intensidad?')).toBeNull();
});

test('Aprende abre una lección por ruta y vuelve a su lista', () => {
  renderRouter(rutas, { initialUrl: '/aprende' });
  fireEvent.press(screen.getByText('Comer con presencia'));
  expect(screen).toHavePathname('/leccion/comer-presente');
  fireEvent.press(screen.getByText('‹ Aprende'));
  expect(screen).toHavePathname('/aprende');
});

test('un borrado pendiente bloquea también el enlace directo a check-in', () => {
  mockDatos.borrado = { tipo: 'todo', fase: 'remoto' };
  renderRouter(rutas, { initialUrl: '/check-in' });
  expect(screen.getByText('Reanudar borrado')).toBeTruthy();
  expect(screen.queryByText('¿Con qué intensidad?')).toBeNull();
});

test('un identificador de lección inexistente ofrece regreso y no produce una pantalla vacía', () => {
  renderRouter(rutas, { initialUrl: '/leccion/no-existe' });
  expect(screen.getByText('No encontramos esta lección')).toBeTruthy();
  fireEvent.press(screen.getByText('Volver a Aprende'));
  expect(screen).toHavePathname('/aprende');
});

test('la carga del teléfono conserva el enlace directo hasta restaurar el perfil', () => {
  const restaurados = mockDatos;
  mockDatos = null;
  renderRouter(rutas, { initialUrl: '/check-in' });
  expect(screen.queryByText('¿Con qué intensidad?')).toBeNull();
  act(() => mockSetDatos(restaurados));
  expect(screen).toHavePathname('/check-in');
  expect(screen.getByText('¿Con qué intensidad?')).toBeTruthy();
});

test('abrir una notificación espera el consentimiento y después llega a su herramienta', () => {
  const completo = mockDatos;
  mockDatos = { ...mockDatos, perfil: null };
  renderRouter(rutas, { initialUrl: '/' });
  act(() => mockNotificar('/respira'));
  expect(screen).toHavePathname('/bienvenida');
  act(() => mockSetDatos(completo));
  expect(screen).toHavePathname('/respira');
});

test.each([['Me está costando', '/me-esta-costando'], ['Pausa de 1 minuto', '/respira'], ['Hacer mi check-in', '/check-in']])(
  'Herramientas muestra solo lo disponible y %s abre su ruta', (titulo, ruta) => {
    renderRouter(rutas, { initialUrl: '/herramientas' });
    expect(screen.queryByText(/hambre|Diario/)).toBeNull();
    fireEvent.press(screen.getByText(titulo));
    expect(screen.getPathname()).toBe(ruta);
  });

test('hambre emocional abre la lección y vuelve al mismo paso con las respuestas', () => {
  renderRouter(rutas, { initialUrl: '/me-esta-costando' });
  fireEvent.press(screen.getByLabelText('2 de 5'));
  fireEvent.press(screen.getByText('Continuar'));
  fireEvent.press(screen.getByText('Saltar la respiración'));
  const enlace = () => screen.queryByText('Lección opcional · 2 min');
  fireEvent.press(screen.getByText('Hambre física'));
  expect(enlace()).toBeNull();
  fireEvent.press(screen.getByText('Hambre emocional'));
  fireEvent.press(enlace());
  expect(screen).toHavePathname('/leccion/hambre-emocional');
  act(() => router.back());
  expect(screen).toHavePathname('/me-esta-costando');
  expect(screen.getByRole('button', { name: /^Hambre emocional/ })).toBeSelected();
  fireEvent.press(screen.getByText('Continuar'));
  expect(screen.getByText('¿Qué necesitas ahora?')).toBeTruthy();
});
