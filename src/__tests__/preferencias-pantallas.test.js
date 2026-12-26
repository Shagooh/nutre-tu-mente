import { fireEvent, render, screen } from '@testing-library/react-native';
import Ajustes from '../screens/Ajustes';
import Onboarding from '../screens/Onboarding';

jest.mock('react-native/Libraries/Components/Keyboard/KeyboardAvoidingView', () => ({ __esModule: true, default: require('react-native').View }));
jest.setTimeout(20000);
const tocar = (t) => fireEvent.press(screen.getByText(t));
const casilla = (name) => screen.getByRole('checkbox', { name });

test('la bienvenida guarda varios momentos y dos estilos, y señala recordatorios sin activarlos', () => {
  const guardar = jest.fn(async () => {});
  render(<Onboarding onTerminar={guardar} />);
  tocar('Saltar bienvenida');
  fireEvent.press(screen.getByRole('checkbox'));
  tocar('Acepto y continúo');
  tocar('Continuar'); tocar('Continuar');
  fireEvent.press(screen.getAllByRole('button')[0]);
  tocar('Continuar');
  const continuar = () => screen.getByRole('button', { name: 'Continuar' });
  expect(continuar()).toBeDisabled();
  fireEvent.press(casilla('En la noche'));
  fireEvent.press(casilla('En la noche'));
  expect(continuar()).toBeDisabled();
  fireEvent.press(casilla('En la noche'));
  fireEvent.press(casilla('En la tarde'));
  expect(casilla('En la noche')).toBeChecked();
  tocar('Continuar');
  expect(screen.getAllByText(/Coincide con un momento que te cuesta/)).toHaveLength(2);
  screen.getAllByRole('checkbox').forEach((c) => expect(c).not.toBeChecked());
  tocar('Continuar');
  fireEvent.press(casilla(/^Afirmaciones/));
  fireEvent.press(casilla(/^Motivacionales/));
  expect(casilla(/^Motivacionales/)).not.toBeChecked();
  expect(screen.getByRole('alert')).toHaveTextContent(/hasta dos/);
  tocar('Continuar');
  fireEvent.press(screen.getByLabelText('3 de 5'));
  tocar('Continuar'); tocar('Continuar'); tocar('Empezar');
  expect(guardar.mock.calls[0][0]).toMatchObject({ momentos: ['tarde', 'noche'], momento: 'tarde', estilos: ['autocuidado', 'afirmaciones'], estilo: 'autocuidado' });
  expect(guardar.mock.calls[0][0].recordatorios.some((r) => r.activo)).toBe(false);
});

test('Perfil parte del estilo anterior, admite dos y no se queda sin ninguno', () => {
  const cambiar = jest.fn();
  const perfil = { nombre: 'Ana', flor: 'roble', estilo: 'autocuidado', recordatorios: [] };
  const { rerender } = render(<Ajustes perfil={perfil} onCambiarPerfil={cambiar} />);
  expect(casilla('De autocuidado')).toBeChecked();
  fireEvent.press(casilla('De autocuidado'));
  expect(cambiar).not.toHaveBeenCalled();
  fireEvent.press(casilla('Motivacionales'));
  expect(cambiar).toHaveBeenLastCalledWith({ estilos: ['motivacional', 'autocuidado'] });
  rerender(<Ajustes perfil={{ ...perfil, estilos: ['motivacional', 'autocuidado'] }} onCambiarPerfil={cambiar} />);
  fireEvent.press(casilla('Afirmaciones'));
  expect(cambiar).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert')).toHaveTextContent(/hasta dos/);
});
