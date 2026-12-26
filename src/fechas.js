const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Reciben fechas ISO del bosque (AAAA-MM o AAAA-MM-DD) y no dependen de la zona horaria del teléfono.
export const nombreMes = (fecha) => MESES[Number(fecha.slice(5, 7)) - 1];
export const diaEnPalabras = (fecha) => `${Number(fecha.slice(8, 10))} de ${nombreMes(fecha)}`;
export function mesEnPalabras(fecha) {
  const mes = nombreMes(fecha);
  return `${mes[0].toUpperCase()}${mes.slice(1)} ${fecha.slice(0, 4)}`;
}
export const diasRegistrados = (n) => `${n} ${n === 1 ? 'día registrado' : 'días registrados'}`;
