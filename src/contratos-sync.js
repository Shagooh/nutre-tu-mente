import { normalizarPreferencias } from './preferencias';
import { tratoValido } from './trato-personal';

export const conflicto = (code = 'sync/conflict') => Object.assign(new Error(code), { code });
export function canonico(value) {
  if (Array.isArray(value)) return `[${value.map(canonico).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonico(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
export const iguales = (a, b) => canonico(a) === canonico(b);

// Fusionar tres versiones por campo, nunca decidir por reloj del teléfono.
export function fusionarPerfil(baseOriginal, localOriginal, remotoOriginal) {
  const [base, local, remoto] = [baseOriginal, localOriginal, remotoOriginal].map(normalizarPreferencias);
  if (!remoto) return local;
  if (!base) {
    if (iguales(local, remoto)) return local;
    throw conflicto('sync/profile-conflict');
  }
  const salida = { ...remoto };
  for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remoto)])) {
    // La ausencia histórica no expresa una decisión de borrar esta preferencia.
    if (key === 'trato') {
      const anterior = tratoValido(base.trato) ? base.trato : undefined;
      const propio = tratoValido(local.trato) ? local.trato : anterior;
      const ajeno = tratoValido(remoto.trato) ? remoto.trato : anterior;
      if (propio !== anterior && ajeno !== anterior && propio !== ajeno) throw conflicto('sync/profile-conflict');
      const elegido = propio !== anterior ? propio : ajeno;
      if (elegido) salida.trato = elegido;
      else delete salida.trato;
      continue;
    }
    const cambiaLocal = !iguales(base[key], local[key]);
    const cambiaRemoto = !iguales(base[key], remoto[key]);
    if (cambiaLocal && cambiaRemoto && !iguales(local[key], remoto[key])) throw conflicto('sync/profile-conflict');
    if (cambiaLocal) salida[key] = local[key];
  }
  return salida;
}
