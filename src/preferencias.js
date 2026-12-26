import { ESTILOS, MOMENTOS } from './content';

// Listas del perfil. `momento` y `estilo` son los formatos anteriores: se leen, pero no se reescriben.
export const MAX_ESTILOS = 2;
const CATALOGOS = {
  momentos: { ids: MOMENTOS.map((m) => m.id), max: MOMENTOS.length },
  estilos: { ids: ESTILOS.map((e) => e.id), max: MAX_ESTILOS },
};

export function listaValida(campo, lista) {
  const { ids, max } = CATALOGOS[campo];
  return Array.isArray(lista) && lista.length > 0 && lista.length <= max
    && new Set(lista).size === lista.length && lista.every((id) => ids.includes(id));
}
// Orden del catálogo: la misma elección en dos teléfonos debe ser idéntica.
export const ordenar = (campo, lista) => CATALOGOS[campo].ids.filter((id) => lista.includes(id));

export const momentosDe = (perfil) => (listaValida('momentos', perfil?.momentos) ? ordenar('momentos', perfil.momentos)
  : listaValida('momentos', [perfil?.momento]) ? [perfil.momento] : []);
export const estilosDe = (perfil) => (listaValida('estilos', perfil?.estilos) ? ordenar('estilos', perfil.estilos)
  : listaValida('estilos', [perfil?.estilo]) ? [perfil.estilo] : ['autocuidado']);

// Retira valores que esta versión no reconoce, sin tocar los campos anteriores ni atribuir una elección.
export function normalizarPreferencias(perfil) {
  if (!perfil || !['momentos', 'estilos', 'avisoRegreso'].some((campo) => Object.hasOwn(perfil, campo))) return perfil;
  const salida = { ...perfil };
  for (const campo of Object.keys(CATALOGOS)) {
    if (!Object.hasOwn(salida, campo)) continue;
    if (listaValida(campo, salida[campo])) salida[campo] = ordenar(campo, salida[campo]);
    else delete salida[campo];
  }
  if (Object.hasOwn(salida, 'avisoRegreso') && typeof salida.avisoRegreso !== 'boolean') delete salida.avisoRegreso;
  return salida;
}

export const alternarMomento = (momentos, id) => ordenar('momentos',
  momentos.includes(id) ? momentos.filter((m) => m !== id) : [...momentos, id]);

// Siempre queda uno, y nunca más de dos: si no se puede cambiar, devuelve la misma lista y el motivo.
export function alternarEstilo(estilos, id) {
  if (estilos.includes(id)) {
    return estilos.length === 1 ? { estilos, aviso: 'Deja al menos un estilo elegido.' }
      : { estilos: estilos.filter((e) => e !== id), aviso: '' };
  }
  return estilos.length >= MAX_ESTILOS ? { estilos, aviso: 'Puedes elegir hasta dos. Quita uno para cambiarlo.' }
    : { estilos: ordenar('estilos', [...estilos, id]), aviso: '' };
}
