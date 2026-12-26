import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { asegurarIds, nuevoId, tocarPerfil } from './fusion';
import { identidadBosqueValida, migrarCalendario } from './contrato-bosque';
import { diasDesde, hoyISO } from './logic';
import { crearPersistencia } from './persistencia';
import { revisionDiagnostico } from './modo-revision';
import { normalizarPreferencias } from './preferencias';
import { normalizarTrato } from './trato-personal';

const KEY = 'nutre-tu-mente:v1';
export const datosVacios = () => ({
  versionAlmacen: 1,
  perfil: null, checkins: [], cuestas: [], lecciones: [], mental: [], retornos: 0,
  ultimaVisita: null, cuentaUid: null, ultimaSync: null, perfilActualizado: null,
  perfilSucio: false, perfilBase: null, perfilRevision: 0, borrado: null,
  requiereVincular: false, nubeGeneracion: null,
  bosqueId: nuevoId(),
});
export function prepararDatos(value) {
  if (value !== null && (typeof value !== 'object' || Array.isArray(value))) throw new Error('storage/invalid');
  if (value && Object.hasOwn(value, 'versionAlmacen') && value.versionAlmacen !== 1) throw new Error('storage/version');
  const d = { ...datosVacios(), ...value };
  if (!identidadBosqueValida(d.bosqueId)) throw new Error('storage/invalid');
  for (const col of ['checkins', 'cuestas', 'lecciones', 'mental']) {
    if (!Array.isArray(d[col])) throw new Error('storage/invalid');
  }
  if (d.perfil !== null && (typeof d.perfil !== 'object' || !Array.isArray(d.perfil.recordatorios))) throw new Error('storage/invalid');
  // El formato persistido admite perfiles históricos. El perfil V1 solo vive en la revisión.
  if (d.perfil && ('incorporacion' in d.perfil || 'schemaVersion' in d.perfil)) throw new Error('storage/version');
  d.perfil = normalizarPreferencias(normalizarTrato(d.perfil));
  d.perfilBase = normalizarPreferencias(normalizarTrato(d.perfilBase));
  if (d.perfil && !d.cuentaUid && !d.requiereVincular && !d.perfilOperacion) Object.assign(d, tocarPerfil());
  const conIds = asegurarIds(d);
  return { ...conIds, checkins: conIds.checkins.map(migrarCalendario) };
}
export function useStore() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [vuelve, setVuelve] = useState(false);
  const [persistencia] = useState(() => crearPersistencia(
    revisionDiagnostico ? { getItem: async () => null, setItem: async () => {} } : AsyncStorage,
    KEY, prepararDatos));
  // Una apertura es arrancar la app o traerla de segundo plano. No depende de la red.
  const registrarVisita = useCallback(async () => {
    let retorno = false, repetida = false;
    await persistencia.actualizar((d) => {
      // Dos activaciones seguidas cuentan como una y no ocultan el mensaje.
      repetida = d.ultimaVisita === hoyISO();
      retorno = Boolean(d.perfil) && diasDesde(d.ultimaVisita) >= 3;
      return { ultimaVisita: hoyISO(), ...(retorno ? { retornos: d.retornos + 1, ...tocarPerfil() } : {}) };
    });
    if (!repetida) setVuelve(retorno);
  }, [persistencia]);
  const cargar = useCallback(async () => {
    setError(null);
    try {
      await persistencia.cargar();
      await registrarVisita();
    } catch {
      setError('No pudimos recuperar o guardar tus datos. Tu copia se conserva. Intenta otra vez.');
    }
  }, [persistencia, registrarVisita]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (estado) => {
      const d = persistencia.leerActual();
      // El mismo día no cambia nada: el mensaje sigue hasta que lo cierre.
      if (estado !== 'active' || !d || d.borrado || d.ultimaVisita === hoyISO()) return;
      registrarVisita().catch(() => setError('No pudimos guardar el cambio. Tus datos anteriores se conservan. Intenta otra vez.'));
    });
    return () => sub.remove();
  }, [persistencia, registrarVisita]);
  useEffect(() => {
    const quitar = persistencia.escuchar(setDatos);
    void Promise.resolve().then(cargar);
    return quitar;
  }, [cargar, persistencia]);
  const actualizar = useCallback((fn, vigente, reemplazar = false) => {
    const tarea = persistencia.actualizar(fn, vigente, reemplazar).then((res) => {
      setError(null);
      return res;
    }, (e) => {
      setError('No pudimos guardar el cambio. Tus datos anteriores se conservan. Intenta otra vez.');
      throw e;
    });
    // Los formularios esperan esta promesa. Ajustes y otras acciones que no
    // esperan siguen recibiendo el fallo mediante el aviso global.
    tarea.catch(() => { /* El aviso global conserva el error visible. */ });
    return tarea;
  }, [persistencia]);
  const borrarTodo = useCallback(async () => {
    await actualizar(() => ({ ...datosVacios(), ultimaVisita: hoyISO() }), undefined, true);
    setVuelve(false);
  }, [actualizar]);
  return { datos, actualizar, borrarTodo, vuelve, error, reintentar: cargar, leerActual: persistencia.leerActual, cerrarVuelve: () => setVuelve(false) };
}
