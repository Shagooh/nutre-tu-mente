import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { relojBosque } from './reloj-bosque';

// Día del bosque, al corriente si la app queda abierta al cambiar de fecha.
export function useHoyBosque() {
  const [hoy, setHoy] = useState(() => relojBosque.hoy());
  useEffect(() => {
    const refrescar = () => setHoy(relojBosque.hoy());
    const timer = setInterval(refrescar, 60000);
    const sub = AppState.addEventListener('change', (estado) => { if (estado === 'active') refrescar(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, []);
  return hoy;
}
