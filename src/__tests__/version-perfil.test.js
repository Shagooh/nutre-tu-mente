import React from 'react';
import { render, screen } from '@testing-library/react-native';
import Ajustes from '../screens/Ajustes';
import { version } from '../../package.json';

jest.mock('react-native/Libraries/Components/Keyboard/KeyboardAvoidingView', () => ({ __esModule: true, default: require('react-native').View }));

test('Perfil muestra al final la versión de package.json', () => {
  render(<Ajustes perfil={{ nombre: 'Ana', recordatorios: [], flor: 'roble' }} onCambiarPerfil={jest.fn()} />);
  expect(screen.getByTestId('version-app').props.children.join('')).toContain(version);
  expect(screen.getByText(/versión \d+\.\d+\.\d+/)).toBeTruthy();
});
